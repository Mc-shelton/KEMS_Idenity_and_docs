import { Request, Response } from "express";
import { errorEnums, IObject } from "../types";
import { customErrorChecker } from "../errors";
import Logger from "../../startup/logger";
import { cCountry, cRoles } from "../interface";
import { rolesService } from "../services";
import { acl_weights } from "../middlewares/actl_weights";

const logger = new Logger('roles controllers')
const createRole = async (req: Request, res: Response) => {
    const { name, type, permissions, apps, edit } = req.body;
    if (!apps || !name || !Array.isArray(permissions) || !Array.isArray(apps))
        return res.status(400).json({ message: errorEnums.FIELDS });
    try {
        const role: cRoles = {
            name,
            type,
            acls_id: ''
        }
        const r = await rolesService.createRole(role, apps, permissions, edit)
        res.status(200).json({ message: "role updated", data: r });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const getRoles = async (req: Request, res: Response) => {
    try {
        const r = await rolesService.getRoles()
        res.status(200).json({ message: "roles", data: r });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};


const getRoleByName = async (req: Request, res: Response) => {
    const { role } = req.query as IObject
    if (!role) return res.status(400).json({ message: errorEnums.FIELDS })

    try {
        const r = await rolesService.getRoleByName(role)
        res.status(200).json({ message: "role", data: r });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const getRoleById = async (req: Request, res: Response) => {
    const { role } = req.query as IObject
    if (!role) return res.status(400).json({ message: errorEnums.FIELDS })

    try {
        const r = await rolesService.getRoleById(role)
        res.status(200).json({ message: "role", data: r });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const createCountry = async (req: Request, res: Response) => {
    const { name, parent, office_id, currency, edit } = req.body;
    if (!name || !office_id || !currency)
        return res.status(400).json({ message: errorEnums.FIELDS });
    try {
        const c: cCountry = {
            name,
            parent,
            office_id,
            currency
        }
        const country = await rolesService.createCountry(c, edit)
        res.status(200).json({ message: "country updated", data: country });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const getCountries = async (req: Request, res: Response) => {
    try {
        const countries = await rolesService.getCountries()
        res.status(200).json({ message: "countries", data: countries });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const updateUserRoles = async (req: Request, res: Response) => {
    const { roles,rmRoles, id } = req.body
    if (!roles  || !rmRoles || !Array.isArray(roles) || !Array.isArray(rmRoles) || !id) return errorEnums.FIELDS
    try {
        const rs = await rolesService.updateUserRoles(roles, rmRoles, id)
        res.status(200).json({ message: "user roles updated" });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};


const updateUserCountry = async (req: Request, res: Response) => {
    const { user, country } = req.body
    if (!user || !country) return errorEnums.FIELDS
    try {
        const rs = await rolesService.updateUserCountry(user, country)
        res.status(200).json({ message: "user country updated" });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};

const updateUserApps = async (req: Request, res: Response) => {
    const { apps,rmApps, id } = req.body
    if (!apps  || !rmApps || !Array.isArray(apps) || !Array.isArray(rmApps) || apps.length == 0 || !id) return errorEnums.FIELDS
    try {
        const rs = await rolesService.updateUserRoles(apps, rmApps, id)
        res.status(200).json({ message: "user app access updated" });
    } catch (error: any) {
        const err = customErrorChecker(error);
        if (err) return res.status(400).json({ message: error.message });
        res.status(500).json({ message: errorEnums.SERVER });
        logger.genError(error.message);
    }
};


const getPermissions = async (req: Request, res: Response) => {
    return res.status(200).json({
        message: 'permissions',
        data: Object.entries(acl_weights).map(([key, value]) => ({ key, value }))
    })

}

export {
    getRoles,
    updateUserApps,
    updateUserCountry,
    createCountry,
    updateUserRoles,
    createRole,
    getRoleById,
    getCountries,
    getPermissions,
    getRoleByName
}
