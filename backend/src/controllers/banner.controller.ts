import { Request, Response, NextFunction } from "express";
import * as bannerService from "../services/banner.service";
import { uploadToCloudinary } from "../middlewares/upload";

export async function listActive(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bannerService.getActiveBanners();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await bannerService.listBanners();
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    let image = req.body.image;
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file, "banners");
      image = uploaded.url;
    }
    const data = await bannerService.createBanner({ ...req.body, image });
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    let image = req.body.image;
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file, "banners");
      image = uploaded.url;
    }
    const data = await bannerService.updateBanner(req.params.id, { ...req.body, image });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await bannerService.deleteBanner(req.params.id);
    res.json({ success: true, message: "Banner eliminado" });
  } catch (err) {
    next(err);
  }
}
