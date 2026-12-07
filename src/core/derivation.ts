import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from '@bitcoinerlab/secp256k1';
import { BIP32Factory } from 'bip32';
import { mnemonicToSeedSync } from 'bip39';
import { keccak256 } from 'ethers';
import bs58check from 'bs58check';
import { sha256 } from '@noble/hashes/sha256';
import { ripemd160 } from '@noble/hashes/ripemd160';
import { TronWeb } from 'tronweb';

bitcoin.initEccLib(ecc);
const bip32 = BIP32Factory(ecc);

export const DERIVATION_PATHS: Record<string, { path: string; label: string }[]> = {
  trust: [
    { path: "m/44'/0'/0'/0/0", label: 'BTC' },
    { path: "m/49'/0'/0'/0/0", label: 'BTC (BIP49)' },
    { path: "m/84'/0'/0'/0/0", label: 'BTC (BIP84)' },
    { path: "m/44'/60'/0'/0/0", label: 'EVM (ETH/BNB/USDT...)' },
    { path: "m/44'/2'/0'/0/0", label: 'LTC (SegWit)' },
    { path: "m/44'/3'/0'/0/0", label: 'DOGE' },
    { path: "m/44'/145'/0'/0/0", label: 'BCH' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' },
    { path: "m/44'/144'/0'/0/0", label: 'XRP' },
    { path: "m/44'/397'/0'/0/0", label: 'NEAR' }
  ],
  safepal: [
    { path: "m/44'/0'/0'/0/0", label: 'BTC' },
    { path: "m/44'/60'/0'/0/0", label: 'EVM' },
    { path: "m/44'/2'/0'/0/0", label: 'LTC (SegWit)' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' }
  ],
  metamask: [
    { path: "m/44'/60'/0'/0/0", label: 'ETH' }
  ],
  electrum: [
    { path: "m/0'/0/0", label: 'BTC' },
    { path: "m/84'/0'/0'/0/0", label: 'BTC (BIP84)' }
  ],
  zenhir: [
    { path: "m/44'/60'/0'/0/0", label: 'EVM' }
  ]
};

// تنظیمات شبکه‌ها برای بیت‌کوین و فورک‌های آن
const networks = {
  btc: bitcoin.networks.bitcoin,
  ltc: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x30, scriptHash: 0x32, bech32: 'ltc' } as any,
  doge: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x1e, scriptHash: 0x16 } as any,
  bch: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x00, scriptHash: 0x05 } as any
};

export function deriveAddresses(wallet: string, mnemonic: string, coins: string[]): Record<string, string[]> {
  const seed = mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed);
  const result: Record<string, string[]> = {};
  const paths = DERIVATION_PATHS[wallet] || DERIVATION_PATHS.trust;
  const tronWeb = new TronWeb({ fullHost: 'https://api.trongrid.io' });

  for (const coin of coins) {
    const list: string[] = [];
    for (const p of paths) {
      try {
        const node = root.derivePath(p.path);
        const pubkey = Buffer.from(node.publicKey);

        if (coin === 'btc') {
          if (p.path.includes("84'")) {
            const { address } = bitcoin.payments.p2wpkh({ pubkey, network: networks.btc });
            if (address) list.push(address);
          } else if (p.path.includes("49'")) {
            const { address } = bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh({ pubkey, network: networks.btc }), network: networks.btc });
            if (address) list.push(address);
          } else {
            const { address } = bitcoin.payments.p2pkh({ pubkey, network: networks.btc });
            if (address) list.push(address);
          }
        } 
        else if (coin === 'ltc') {
          // برای لایت کوین از فرمت SegWit (شروع با ltc1) استفاده می‌کنیم
          const { address } = bitcoin.payments.p2wpkh({ pubkey, network: networks.ltc });
          if (address) list.push(address);
        } 
        else if (coin === 'bch') {
          // برای بیت‌کوین کش از فرمت Legacy (شروع با q)
          const { address } = bitcoin.payments.p2pkh({ pubkey, network: networks.bch });
          if (address) list.push(address);
        } 
        else if (coin === 'doge') {
          const { address } = bitcoin.payments.p2pkh({ pubkey, network: networks.doge });
          if (address) list.push(address);
        } 
        else if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx', 'okb'].includes(coin)) {
          if (p.path.includes("60'")) {
             list.push('0x' + keccak256(pubkey.slice(1)).slice(-40));
          }
        } 
        else if (coin === 'tron') {
          if (p.path.includes("195'")) {
            const hexAddr = '0x' + keccak256(pubkey.slice(1)).slice(-40);
            list.push(tronWeb.address.fromHex(hexAddr));
          }
        } 
        else if (coin === 'xrp') {
          if (p.path.includes("144'")) {
            const h1 = sha256(pubkey);
            const h2 = ripemd160(h1);
            const withPrefix = Buffer.concat([Buffer.from([0x00]), h2]);
            const checksum = sha256(sha256(withPrefix)).slice(0, 4);
            list.push(bs58check.encode(Buffer.concat([withPrefix, checksum])));
          }
        } 
        else if (coin === 'near') {
          if (p.path.includes("397'")) {
            list.push(Buffer.from(sha256(pubkey)).toString('hex'));
          }
        }
      } catch (e) { 
        // نادیده گرفتن خطای مسیرهای تعریف نشده
      }
    }
    if (list.length > 0) {
      result[coin] = Array.from(new Set(list));
    }
  }
  return result;
}
