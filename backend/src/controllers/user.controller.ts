import { Response, NextFunction } from "express";
import * as userService from "../services/user.service";
import { AuthRequest } from "../types";
import { uploadToCloudinary } from "../middlewares/upload";

function requireUser(req: AuthRequest, res: Response): string | null {
  if (!req.user) {
    res.status(401).json({ success: false, error: "Autenticación requerida" });
    return null;
  }
  return req.user.id;
}

export async function getProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    const user = await userService.getProfile(userId);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;

    let avatar = req.body.avatar;
    if (req.file) {
      const result = await uploadToCloudinary(req.file, "avatars");
      avatar = result.url;
    }

    const user = await userService.updateProfile(userId, { ...req.body, avatar });
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    await userService.changePassword(userId, req.body.currentPassword, req.body.newPassword);
    res.json({ success: true, message: "Contraseña actualizada" });
  } catch (err) {
    next(err);
  }
}

export async function getAddresses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    const addresses = await userService.getAddresses(userId);
    res.json({ success: true, data: addresses });
  } catch (err) {
    next(err);
  }
}

export async function createAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    const address = await userService.createAddress(userId, req.body);
    res.status(201).json({ success: true, data: address });
  } catch (err) {
    next(err);
  }
}

export async function updateAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    const address = await userService.updateAddress(userId, req.params.id, req.body);
    res.json({ success: true, data: address });
  } catch (err) {
    next(err);
  }
}

export async function deleteAddress(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = requireUser(req, res);
    if (!userId) return;
    await userService.deleteAddress(userId, req.params.id);
    res.json({ success: true, message: "Dirección eliminada" });
  } catch (err) {
    next(err);
  }
}
