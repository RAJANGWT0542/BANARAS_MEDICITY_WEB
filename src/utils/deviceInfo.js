import { UAParser } from "ua-parser-js";


export const getDeviceInfo = async () => {
  const parser = new UAParser();
  const result = parser.getResult();
  let ipAddress = "";
  try {
    const response = await fetch("https://api.ipify.org?format=json");
    const data = await response.json();

    ipAddress = data.ip;
  } catch (error) {
    console.error("Unable to get IP address:", error);
  }

  return {
    ipAddress,
    deviceName: result.device.model || result.device.vendor || "Web Browser",
    deviceType: result.device.type || "Desktop",
    browserName: result.browser.name || "Unknown",
    operatingSystem: result.os.name
      ? `${result.os.name}${result.os.version ? ` ${result.os.version}` : ""}`
      : "Unknown",
  };
};
