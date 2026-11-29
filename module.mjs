// @ts-check
import { appRoot } from "@prisma/composer";
import webService from "./src/service.mjs";

export default appRoot("community", ({ provision }) => {
  provision(webService);
});
