import { startServer } from './app';
import { logInternalError } from './httpErrors';

startServer().catch((error) => {
	logInternalError(error, 'Backend startup');
	process.exit(1);
});
