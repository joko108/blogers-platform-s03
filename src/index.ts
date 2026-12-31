import express from "express";
import { setupApp } from "./setup-app";
import { SETTINGS } from "./settings/config";
import { runDB } from "./db/mongo.db";
import { runMongoose } from "./db/mongoose.db";

// Init main function because connection to database is async.
const bootstrap = async () => {
    const app = express();
    setupApp(app);
    const PORT = SETTINGS.PORT;

    // Connect to database before start server.
    await Promise.all([
        runDB(SETTINGS.MONGO_URL),
        runMongoose(SETTINGS.MONGO_URL),
    ]);

    app.listen(PORT, () => {
        console.log(`Example app listening on port: ${PORT}`);
    });
    return app;
};

bootstrap();
