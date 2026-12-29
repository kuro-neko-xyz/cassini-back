import "dotenv/config";
import Fastify from "fastify";

const fastify = Fastify({
  logger: true,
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
