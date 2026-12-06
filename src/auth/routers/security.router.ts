import { getDevicesHandler } from "./handlers/devices/get-devices.handler";
import { deleteAllDevicesHandler } from "./handlers/devices/delete-all-devices.handler";
import { deleteDeviceHandler } from "./handlers/devices/delete-device.handler";
import { Router } from "express";
import { SECURITY_ROUTES } from "../constants/security.path";
import { refreshTokenGuard } from "../guards/refresh-token.guard";

export const securityRouter = Router({});

securityRouter
    .get(
        SECURITY_ROUTES.DEVICES,
        refreshTokenGuard,
        getDevicesHandler
    )

    .delete(
        SECURITY_ROUTES.DEVICES,
        refreshTokenGuard,
        deleteAllDevicesHandler
    )

    .delete(
        SECURITY_ROUTES.DEVICE_BY_ID,
        refreshTokenGuard,
        deleteDeviceHandler
    );
