import "dotenv/config";
import Fastify, { FastifyError } from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";

const fastify = Fastify({
  logger: true,
  bodyLimit: 10 * 1024,
});

fastify.register(cors, {
  origin: process.env.FRONTEND_ORIGIN || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
});

fastify.register(cookie);

fastify.setErrorHandler<FastifyError>((error, request, reply) => {
  const status = error.statusCode ?? 500;

  if (status >= 500) {
    request.log.error(error);
    return reply.status(status).send({ message: "Internal server error" });
  }

  return reply.status(status).send({ message: error.message });
});

const start = async () => {
  try {
    await fastify.listen({
      host: process.env.HOST || "0.0.0.0",
      port: Number(process.env.PORT) || 3000,
    });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
