import "dotenv/config";
import { connect } from "../models";
export async function start() {
  await connect();
}
