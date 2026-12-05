import { TokenDbModel } from "../../types/token-db.model";
import { DeviceViewModel } from "../../types/device-view-model";

export const mapToDeviceViewModel = (device: TokenDbModel): DeviceViewModel => {
    return {
        ip: device.ip,
        title: device.title,
        lastActiveDate: device.lastActiveDate.toISOString(),  // Date -> string
        deviceId: device.deviceId,
    };
};
