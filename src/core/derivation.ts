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
    { path: "m/44'/60'/0'/0/0", label: 'ETH/EVM' },
    { path: "m/44'/2'/0'/0/0", label: 'LTC' },
    { path: "m/44'/3'/0'/0/0", label: 'DOGE' },
    { path: "m/44'/145'/0'/0/0", label: 'BCH' },
    { path: "m/44'/195'/0'/0/0", label: 'TRON' },
    { path: "m/44'/144'/0'/0/0", label: 'XRP' }
  ],
  safepal: [{ path: "m/44'/0'/0'/0/0", label: 'BTC' }, { path: "m/44'/60'/0'/0/0", label: 'ETH' }],
  metamask: [{ path: "m/44'/60'/0'/0/0", label: 'ETH' }, { path: "m/44'/60'/0'/0/1", label: 'ETH2' }],
  electrum: [{ path: "m/0'/0/0", label: 'BTC' }, { path: "m/44'/0'/0'/0/0", label: 'BTC2' }],
  zenhir: [{ path: "m/44'/60'/0'/0/0", label: 'EVM' }]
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
        
        if (coin === 'btc') {
          if (p.path.includes("84'")) {
            const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin });
            if (address) list.push(address);
          } else if (p.path.includes("49'")) {
            const { address } = bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin }), network: bitcoin.networks.bitcoin });
            if (address) list.push(address);
          } else {
            const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: bitcoin.networks.bitcoin });
            if (address) list.push(address);
          }
        } else if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx'].includes(coin)) {
          if (p.path.includes("60'")) {
             list.push('0x' + keccak256(node.publicKey.slice(1)).slice(-40));
          }
        } else if (coin === 'tron' && p.path.includes("195'")) {
          const hexAddr = '0x' + keccak256(node.publicKey.slice(1)).slice(-40);
          const tronAddress = tronWeb.address.fromHex(hexAddr);
          list.push(tronAddress);
        } else if (coin === 'xrp' && p.path.includes("144'")) {
          const pubKey = node.publicKey;
          const h1 = sha256(pubKey);
          const h2 = ripemd160(h1);
          const withPrefix = Buffer.concat([Buffer.from([0x00]), h2]);
          const checksum = sha256(sha256(withPrefix)).slice(0, 4);
          const address = bs58check.encode(Buffer.concat([withPrefix, checksum]));
          list.push(address);
        } else if (coin === 'ltc' && p.path.includes("2'")) {
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x30, scriptHash: 0x32, bech32: 'ltc' } as any });
          if (address) list.push(address);
        } else if (coin === 'doge' && p.path.includes("3'")) {
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x1e, scriptHash: 0x16 } as any });
          if (address) list.push(address);
        } else if (coin === 'bch' && p.path.includes("145'")) {
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x00, scriptHash: 0x05 } as any });
          if (address) list.push(address);
        }
      } catch (e) { /* skip */ }
    }
    if (list.length) result[coin] = Array.from(new Set(list));
  }
  return result;
                                                      }
