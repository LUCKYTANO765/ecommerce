import { Request, Response, NextFunction } from "express";
import * as adminService from "../services/admin.service";

export async function dashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.getDashboardKPIs();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.listUsers(req.query.search as string | undefined);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function salesReport(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.getSalesReport(
      req.query.startDate as string | undefined,
      req.query.endDate as string | undefined
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.adminUpdateUser(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
