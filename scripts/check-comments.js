import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { parse } from '@babel/parser'
import postcss from 'postcss'

function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!['node_modules','dist','.git','.vercel','coverage'].includes(entry.name)) scan(file)
      continue
    }
    const ext = extname(file).toLowerCase()
    if (!/^[.](?:[cm]?[jt]sx?|css|html|svg)$/.test(ext)) continue
    const source = readFileSync(file,'utf8')
    function fail(line) {
      console.error(file + ':' + line + ' contains a comment')
      process.exitCode = 1
    }
    if (ext === '.css') postcss.parse(source,{from:file}).walkComments(node => fail(node.source.start.line))
    else if (['.html','.svg'].includes(ext)) {
      const index = source.indexOf('<' + '!--')
      if (index >= 0) fail(source.slice(0,index).split('\n').length)
    } else {
      const plugins = ext.includes('ts') ? ['typescript'] : []
      if (ext.endsWith('x') || ext === '.js') plugins.push('jsx')
      for (const comment of parse(source,{sourceType:'unambiguous',plugins}).comments) fail(comment.loc.start.line)
    }
  }
}

scan('.')
