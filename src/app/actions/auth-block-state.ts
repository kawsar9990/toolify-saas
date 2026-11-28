"use server";

import { getInitialAuthBlockState } from "./auth-guard";

export async function getDeviceBlockState() {
  return getInitialAuthBlockState();
}