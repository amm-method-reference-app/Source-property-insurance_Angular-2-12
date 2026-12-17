"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.API_BASE = void 0;
const environment_1 = require("../../environments/environment");
// API base comes from the environment file; the backend binds to loopback only.
exports.API_BASE = environment_1.environment.apiBase;
