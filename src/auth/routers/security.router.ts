import { accessTokenGuard } from "../guards/access-token.guard";
import { getDevicesHandler } from "./handlers/devices/get-devices.handler";
import { deleteAllDevicesHandler } from "./handlers/devices/delete-all-devices.handler";
import { deleteDeviceHandler } from "./handlers/devices/delete-device.handler";
import { Router } from "express";
import { SECURITY_ROUTES } from "../constants/security.path";

export const securityRouter = Router({});

securityRouter
    .get(
        SECURITY_ROUTES.DEVICES,
        accessTokenGuard,
        getDevicesHandler
    )

    .delete(
        SECURITY_ROUTES.DEVICES,
        accessTokenGuard,
        deleteAllDevicesHandler
    )

    .delete(
        SECURITY_ROUTES.DEVICE_BY_ID,
        accessTokenGuard,
        deleteDeviceHandler
    );