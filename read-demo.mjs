import { cac } from 'cac'

const cli = cac('read-demo')
cli
  .command('summarize <file>', 'Summarize a file')
  .option('--format <name>', 'Output format', { default: 'text' })
  .action((file, options) => {
    console.log(JSON.stringify({ file, format: options.format }))
  })

cli.help()
cli.parse()
