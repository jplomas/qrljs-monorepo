import { RLP } from '@theqrl/rlp'
import assert from 'assert'

const nestedList = [[], [[]], [[], [[]]]]
const encoded = RLP.encode(nestedList)
const decoded = RLP.decode(encoded)

assert.deepStrictEqual(decoded, nestedList, 'decoded output does not match original')
