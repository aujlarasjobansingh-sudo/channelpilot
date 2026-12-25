// CHROMIUM=/path/to/chrome uses your own browser; otherwise the one setup.sh installed
import { chromium } from 'playwright';
export const launch = () => chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
