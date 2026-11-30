import app from "./app";
import { envConfig } from "./config";


const main = () => {
    try {
        app.listen(envConfig.PORT, () => {
          console.log(`Server is running on http://localhost:${envConfig.PORT}`);
        });
    } catch (error) {
        console.error("Error during server startup:", error);
        process.exit(1); // Exit the process with an error code
    }
}

main();