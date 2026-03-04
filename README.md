[@zokugun/docon-jsonc](https://github.com/zokugun/node-docon-jsonc)
===================================================================

[![MIT licensed](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![NPM Version](https://img.shields.io/npm/v/@zokugun/docon-jsonc.svg?colorB=green)](https://www.npmjs.com/package/@zokugun/docon-jsonc)
[![Donation](https://img.shields.io/badge/donate-ko--fi-green)](https://ko-fi.com/daiyam)
[![Donation](https://img.shields.io/badge/donate-liberapay-green)](https://liberapay.com/daiyam/donate)
[![Donation](https://img.shields.io/badge/donate-paypal-green)](https://paypal.me/daiyam99)

JSONC adapter for Docon documents

Installation
------------

```bash
npm install @zokugun/docon-jsonc
```

Usage
-----

```typescript
import { jsoncToDocon, doconToJsonc } from '@zokugun/docon-jsonc';
import fse from '@zokugun/fs-extra-plus/async';

async function main() {
    const input = await fse.readFile(file, 'utf8');
    if(input.fails) {
        return;
    }

    const document = jsoncToDocon(input.value);
    if(document.fails) {
        return;
    }

    // make edits

    const output = doconToJsonc(document.value);
     if(output.fails) {
        return;
    }

    const writeResult = await fse.writeFile(file, output, 'utf8');
    if(writeResult.fails) {
        return;
    }

    console.log('Success!');
}

await main();
```

Donations
---------

Support this project by becoming a financial contributor.

<table>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_kofi.png" alt="Ko-fi" width="80px" height="80px"></td>
        <td><a href="https://ko-fi.com/daiyam" target="_blank">ko-fi.com/daiyam</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_liberapay.png" alt="Liberapay" width="80px" height="80px"></td>
        <td><a href="https://liberapay.com/daiyam/donate" target="_blank">liberapay.com/daiyam/donate</a></td>
    </tr>
    <tr>
        <td><img src="https://raw.githubusercontent.com/daiyam/assets/master/icons/256/funding_paypal.png" alt="PayPal" width="80px" height="80px"></td>
        <td><a href="https://paypal.me/daiyam99" target="_blank">paypal.me/daiyam99</a></td>
    </tr>
</table>

License
-------

Copyright &copy; 2026-present Baptiste Augrain

Licensed under the [MIT license](https://opensource.org/licenses/MIT).
