import { dirname, resolve } from '@discordx/importer';
import chokidar from 'chokidar';
import { DIService, MetadataStorage } from 'discordx';

import { bot } from './bot.js';

const importPattern = `${dirname(
        import.meta.url
)}/{events,commands}/**/*.{ts,js}`;

export async function LoadFiles(src: string): Promise<void> {
        const files = await resolve(src);
        await Promise.all(
                files.map(
                        (file) =>
                                import(
                                        `${file}?version=${Date.now().toString()}`
                                )
                )
        );
}

async function Reload() {
        try {
                console.log('> Reloading modules\n');

                bot.removeEvents();
                MetadataStorage.clear();
                DIService.engine.clearAllServices();

                await LoadFiles(importPattern);

                await MetadataStorage.instance.build();
                await bot.initApplicationCommands();
                bot.initEvents();

                console.log('> Reload success\n');
        } catch (error) {
                console.error('> Reload failed:', error);
        }
}

async function run() {
        const watcher = chokidar.watch(importPattern);

        await LoadFiles(importPattern);

        if (process.env.NODE_ENV !== 'production') {
                await import('dotenv').then((d) => d.config());
        }

        if (!process.env.BOT_TOKEN) {
                throw Error('Could not find BOT_TOKEN in your environment');
        }

        await bot.login(process.env.BOT_TOKEN);

        if (process.env.NODE_ENV !== 'production') {
                console.log(
                        '> Hot-Module-Reload enabled in development. Commands will automatically reload.'
                );

                let reloadTimeout: NodeJS.Timeout;
                const debounceReload = () => {
                        clearTimeout(reloadTimeout);
                        reloadTimeout = setTimeout(() => void Reload(), 500);
                };

                watcher.on('add', debounceReload);
                watcher.on('change', debounceReload);
                watcher.on('unlink', debounceReload);
        }
}

void (async () => {
        await run();
})();
