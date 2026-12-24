const app = require('./src/app');

function printRoutes(routes, prefix = '') {
    routes.forEach(route => {
        if (route.route) {
            const methods = Object.keys(route.route.methods).join(', ').toUpperCase();
            console.log(`${methods} ${prefix}${route.route.path}`);
        } else if (route.name === 'router' && route.handle.stack) {
            let newPrefix = prefix;
            // Extract the path prefix from app.use
            if (route.regexp) {
                // Approximate representation
                const match = route.regexp.toString().match(/^\/\^\\(\/.*?)\\\/\?/);
                if (match) {
                    newPrefix = prefix + match[1];
                }
            }
            printRoutes(route.handle.stack, newPrefix);
        }
    });
}

console.log('--- REGISTERED ROUTES ---');
if (app._router && app._router.stack) {
    printRoutes(app._router.stack);
} else {
    console.log('No router stack found');
}
