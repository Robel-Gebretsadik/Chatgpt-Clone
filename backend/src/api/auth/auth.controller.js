import { registerService, loginService, getMeService } from "./auth.service.js";

export async function registerController(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const result = await registerService({ name, email, password });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function loginController(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await loginService({ email, password });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function getMeController(req, res, next) {
  try {
    const user = await getMeService(req.userId);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
