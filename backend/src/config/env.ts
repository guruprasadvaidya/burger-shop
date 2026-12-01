import "dotenv/config.js"

const JWT_SECRET: string = process.env.JWT_SECRET ?? (() => {
 throw new Error("JWT_SECRET is missing in environment variables");
}
) ();

export {JWT_SECRET};
