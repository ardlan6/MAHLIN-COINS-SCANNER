import * as bitcoin from 'bitcoinjs-lib';
import * as ecc from '@bitcoinerlab/secp256k1';
import { BIP32Factory } from 'bip32';
import { mnemonicToSeedSync } from 'bip39';
import { keccak256 } from 'ethers';
import bs58check from 'bs58check';
import { sha256 } from '@noble/hashes/sha256';
import { ripemd160 } from '@noble/hashes/ripemd160';
import { hmac } from '@noble/hashes/hmac';
import { sha512 } from '@noble/hashes/sha512';

bitcoin.initEccLib(ecc);
const bip32 = BIP32Factory(ecc);

export interface WalletMeta { path: string; label: string; }

export const DERIVATION_PATHS: Record<string, WalletMeta[]> = {
  trust: [
    { path: "m/44'/0'/0'/0/0", label: 'BTC (BIP44)' },
    { path: "m/49'/0'/0'/0/0", label: 'BTC (BIP49)' },
    { path: "m/84'/0'/0'/0/0", label: 'BTC (BIP84)' },
    { path: "m/44'/60'/0'/0/0", label: 'ETH / BNB / USDT(ERC20)' },
    { path: "m/44'/2'/0'/0/0", label: 'LTC' },
    { path: "m/44'/3'/0'/0/0", label: 'DOGE' },
    { path: "m/44'/145'/0'/0/0", label: 'BCH' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' },
    { path: "m/44'/144'/0'/0/0", label: 'XRP' },
    { path: "m/44'/397'/0'/0/0", label: 'NEAR' }
  ],
  safepal: [
    { path: "m/44'/0'/0'/0/0", label: 'BTC' },
    { path: "m/44'/60'/0'/0/0", label: 'ETH' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' },
    { path: "m/44'/3'/0'/0/0", label: 'DOGE' },
    { path: "m/44'/2'/0'/0/0", label: 'LTC' }
  ],
  metamask: [
    { path: "m/44'/60'/0'/0/0", label: 'ETH / EVM' },
    { path: "m/44'/60'/0'/0/1", label: 'ETH acc #1' },
    { path: "m/44'/60'/0'/0/2", label: 'ETH acc #2' }
  ],
  electrum: [
    { path: "m/0'/0/0", label: 'BTC (Electrum native)' },
    { path: "m/44'/0'/0'/0/0", label: 'BTC BIP44' },
    { path: "m/49'/0'/0'/0/0", label: 'BTC BIP49' },
    { path: "m/84'/0'/0'/0/0", label: 'BTC BIP84' }
  ],
  zenhir: [
    { path: "m/44'/60'/0'/0/0", label: 'EVM' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' }
  ]
};

export function deriveAddresses(wallet: string, mnemonic: string, coins: string[]): Record<string, string[]> {
  const seed = mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed);
  const result: Record<string, string[]> = {};
  const paths = DERIVATION_PATHS[wallet] || DERIVATION_PATHS.trust;

  for (const coin of coins) {
    const list: string[] = [];
    for (const p of paths) {
      try {
        const node = root.derivePath(p.path);
        if (coin === 'btc') {
          if (p.path.startsWith("m/84'")) {
            const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin });
            if (address) list.push(address);
          } else if (p.path.startsWith("m/49'")) {
            const { address } = bitcoin.payments.p2sh({
              redeem: bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin }),
              network: bitcoin.networks.bitcoin
            });
            if (address) list.push(address);
          } else {
            const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin });
            if (address) list.push(address);
          }
        } else if (coin === 'eth' || coin === 'bnb' || coin === 'usdt' || coin === 'pepe' || coin === 'shiba') {
          if (p.path.includes("60'")) list.push(pubToEth(node.publicKey));
        } else if (coin === 'ltc') {
          if (p.path.includes("2'")) {
            const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x30, scriptHash: 0x32, bech32: 'ltc' } as any });
            if (address) list.push(address);
          }
        } else if (coin === 'doge') {
          if (p.path.includes("3'")) {
            const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x1e, scriptHash: 0x16 } as any });
            if (address) list.push(address);
          }
        } else if (coin === 'bch') {
          if (p.path.includes("145'")) {
            const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x00, scriptHash: 0x05 } as any });
            if (address) list.push(address);
          }
        } else if (coin === 'tron') {
          if (p.path.includes("195'")) list.push(pubToTron(node.publicKey));
        } else if (coin === 'xrp') {
          if (p.path.includes("144'")) list.push(pubToXrp(node.publicKey));
        } else if (coin === 'near') {
          if (p.path.includes("397'")) list.push(pubToNear(node.publicKey));
        }
      } catch { /* skip */ }
    }
    if (list.length) result[coin] = Array.from(new Set(list));
  }
  return result;
}

function pubToEth(pub: Buffer): string {
  const hash = keccak256(pub.slice(1));
  return '0x' + hash.slice(-40);
}

function pubToTron(pub: Buffer): string {
  const hash = keccak256(pub.slice(1));
  const addr = Buffer.from(hash.slice(-40), 'hex');
  const withPrefix = Buffer.concat([Buffer.from([0x41]), addr]);
  const h1 = sha256(withPrefix);
  const h2 = sha256(h1);
  const checksum = h2.slice(0, 4);
  return bs58check.encode(Buffer.concat([withPrefix, checksum]));
}

function pubToXrp(pub: Buffer): string {
  const h1 = sha256(pub);
  const h2 = ripemd160(h1);
  const withPrefix = Buffer.concat([Buffer.from([0x00]), h2]);
  const c1 = sha256(withPrefix);
  const c2 = sha256(c1);
  const checksum = c2.slice(0, 4);
  return bs58check.encode(Buffer.concat([withPrefix, checksum]));
}

function pubToNear(pub: Buffer): string {
  const hash = sha256(pub);
  return Buffer.from(hash).toString('hex');
}
