import fs from 'fs'
import os from 'os'
import {globSync} from 'glob'
import zlib from 'zlib'
import {pipeline} from 'stream/promises'

const isCompressed = /\.(gz|br)$/

function doGzip(file) {
  if (isCompressed.test(file)) return
  const source = fs.createReadStream(file)
  const destination = fs.createWriteStream(`${file}.gz`)
  return pipeline(
    source,
    zlib.createGzip({
      level: 9
    }),
    destination
  )
}

function doBrotli(file) {
  if (isCompressed.test(file)) return
  const source = fs.createReadStream(file)
  const destination = fs.createWriteStream(`${file}.br`)
  return pipeline(
    source,
    zlib.createBrotliCompress({
      params: {
        [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT,
        [zlib.constants.BROTLI_PARAM_QUALITY]: zlib.constants.BROTLI_MAX_QUALITY
      }
    }),
    destination
  )
}

const files = globSync('./public/**/*', {nodir: true, absolute: true})
console.log(`Run compression on ${files.length} files`)

// Every file at once opens four descriptors per file and runs into the open files limit.
const jobs = files.flatMap((file) => [() => doGzip(file), () => doBrotli(file)])
let next = 0
async function worker() {
  while (next < jobs.length) await jobs[next++]()
}
await Promise.all(Array.from({length: os.availableParallelism() * 2}, worker))
console.log(`Compressed`)
