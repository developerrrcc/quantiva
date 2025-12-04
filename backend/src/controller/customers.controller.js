import {
    createCustomersModel,
    findCustomerByEmail,
    verifyCustomerCodeModel,
    obtenerClienteIDModel,
    obtenerClientePorIdModel
} from '../model/customers.model.js';

import { transporter } from '../config/mailer.js'
import { generateCode } from '../utils/generateCode.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

//Controlador para crear nuevo cliente

export const createCustomersController = async (req, res) => {

    try {
        const { nombres, apellidos, email, password_hash } = req.body;

        //validamos entrada de datos

        if( !nombres || !nombres.trim() || 
            !apellidos || !apellidos.trim() || 
            !email || !email.trim() || !password_hash || 
            !password_hash.trim()) {
            
            res.status(400).json({
                success: false,
                message: 'Faltan datos por completar'
            });

        }

        const hashedPassword = await bcrypt.hash(password_hash, 10);

        const code = generateCode();

        const expiration = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

        //GUADAR CLIENTE

         const cliente = await createCustomersModel({
            nombres,
            apellidos,
            email,
            password_hash: hashedPassword,
            verification_code : code,
            verification_expires : expiration
        })

        //enviar email

        await transporter.sendMail({
            from: `"Quantiva" <TuCorreo@gmail.com>`,
            to: email,
            subject: "Código de verificación",
            html: `
                <h2>Bienvenido a Quantiva</h2>
                <p>Tu código de verificación es:</p>
                <h1>${code}</h1>
                <p>Este código expira en 10 minutos.</p>
            `
        });

        res.status(200).json({
            success: true,
            message: 'Cliente registrado y correo enviado.',
            data: cliente
        })

    } catch (error) {
        console.log("ERROR REGISTRO:", error);
        res.status(500).json({
            success: false,
            message: 'Hubo un error en el servicio'
        })
    }
    
    // console.log('Registro extitoso...');
    
}

//Controlador para verificar codigo

export const verifyCodeController  = async (req, res) => {

    try {
        const { email, codigo } = req.body;
        if(!email || !codigo) {
            return res.status(400).json({
                success: false,
                message: 'Correo y código son obligatorio'
            });
        }

        //buscar cliente

        const cliente = await findCustomerByEmail(email);

        
        if (!cliente) {
            return res.status(404).json({
                success: false,
                message: "El correo no está registrado"
            });
        }

        //Ya verificado?

        if (cliente.verified) {
            return res.status(400).json({
                success: false,
                message: "Este correo ya fue verificado"
            });
        }

        //Código correcto?

        if (cliente.verification_code !== codigo) {
            return res.status(400).json({
                success: false,
                message: "Código incorrecto"
            });
        }

        //Expiración

        const now = new Date();
        const exp = new Date(cliente.verification_expires);

        if (now > exp) {
            return res.status(400).json({
                success: false,
                message: "El código ha expirado"
            });
        }

        //Actualizar como verificado (USANDO EL MODELO)

        const updated = await verifyCustomerCodeModel(email);

        return res.status(200).json({
            success: true,
            message: "Correo verificado correctamente",
            data: updated
        });

    } catch (error) {
        console.log("ERROR VERIFICACIÓN:", error);
        return res.status(500).json({
            success: false,
            message: "Error en el servidor"
        });
    }

}

//controlador para obterner ID cliente

export  const obtenerClienteIDController = async (req, res) => {

    try {
        const { id } = req.params;

        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if(!id || !uuidRegex.test(id)) {
            res.status(400).json({
                success: false,
                message: 'El ID Proporcionado es incorrecto'
            })
        }

        const cliente = await obtenerClienteIDModel(id);

        if(!cliente) {
            res.status(404).json({
                success: false,
                message: 'El Cliente no existe'
            })
        }

        res.status(200).json({
            success: true,
            message: 'Cliente encontrado correctamente',
            data: cliente
        })
    } catch (error) {
        console.log('Hubo un error en el servidor');
        res.status(500).json({
            success: false,
            message: 'Hubo un error'
        })
    }

}

//controlador del login clientes

export  const loginCustomerController = async (req, res) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Correo y contraseña son incorrectos'
            })
        }

        const cliente = await findCustomerByEmail(email);

        if(!cliente) {
            return  res.status(404).json({
                success: false,
                message: 'Correo no registrado'
            });
        }

        if(!cliente.verified) {
            return  res.status(403).json({
                success: false,
                message: 'Correo no verificado'
            });
        }

        const match = await  bcrypt.compare(password, cliente.password_hash);

        if(!match) {
            return res.status(401).json({
                success: false,
                message: 'Contraseña Incorrecta'
            });
        }

        //Generar JWT

        // Generar JWT
        const token = jwt.sign(
            { id_uuid: cliente.id_uuid, email: cliente.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
        );

        res.status(200).json({
            success: true,
            message: 'Login exitoso',
            data: {
                id_uuid: cliente.id_uuid,
                nombres: cliente.nombres,
                apellidos: cliente.apellidos,
                email: cliente.email,
                token //aqui envio el token al frontend
            }
        })
    }catch (error) {
        console.error('ERROR LOGIN:', error);
        res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
}

//Controlador para obtener Perfil de cliente

export const obtenerPerfilClienteController = async (req, res) => {
    try {
        // El UUID viene del token
        const { id_uuid } = req.user;

        const cliente = await obtenerClienteIDModel(id_uuid);

        if (!cliente) {
            return res.status(404).json({
                success: false,
                message: 'Cliente no encontrado'
            });
        }

        return res.json({
            success: true,
            message: 'Perfil obtenido correctamente',
            data: cliente
        });

    } catch (error) {
        console.error('Error al obtener perfil:', error);
        return res.status(500).json({
            success: false,
            message: 'Error interno en el servidor'
        });
    }
};
