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

const networks = {
  btc: bitcoin.networks.bitcoin,
  ltc: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x30, scriptHash: 0x32, bech32: 'ltc' } as any,
  doge: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x1e, scriptHash: 0x16 } as any,
  bch: { ...bitcoin.networks.bitcoin, pubKeyHash: 0x00, scriptHash: 0x05 } as any
};

function getEvmAddress(pubkey: Buffer) {
  return '0x' + keccak256(pubkey.slice(1)).slice(-40);
}

function getXrpAddress(pubkey: Buffer) {
  const h1 = sha256(pubkey);
  const h2 = ripemd160(h1);
  const withPrefix = Buffer.concat([Buffer.from([0x00]), h2]);
  const checksum = sha256(sha256(withPrefix)).slice(0, 4);
  return bs58check.encode(Buffer.concat([withPrefix, checksum]));
}

export function deriveAddresses(wallet: string, mnemonic: string, coins: string[]): Record<string, string[]> {
  const seed = mnemonicToSeedSync(mnemonic);
  const root = bip32.fromSeed(seed);
  const result: Record<string, string[]> = {};
  const tronWeb = new TronWeb({ fullHost: 'https://api.trongrid.io' });

  for (const coin of coins) {
    const list: string[] = [];
    
    try {
      if (wallet === 'trust') {
        if (coin === 'btc') {
          // دو آدرس اول که فقط با bc1q شروع می‌شوند (BIP84)
          for (let i = 0; i < 2; i++) {
            const node = root.derivePath(`m/84'/0'/0'/0/${i}`);
            const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: networks.btc });
            if (address) list.push(address);
          }
        } else if (coin === 'ltc') {
          const node = root.derivePath(`m/44'/2'/0'/0/0`);
          const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: networks.ltc });
          if (address) list.push(address);
        } else if (coin === 'bch') {
          const node = root.derivePath(`m/44'/145'/0'/0/0`);
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: networks.bch });
          if (address) list.push(address);
        } else if (coin === 'doge') {
          const node = root.derivePath(`m/44'/3'/0'/0/0`);
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: networks.doge });
          if (address) list.push(address);
        } else if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx', 'okb'].includes(coin)) {
          const node = root.derivePath(`m/44'/60'/0'/0/0`);
          list.push(getEvmAddress(Buffer.from(node.publicKey)));
        } else if (coin === 'tron') {
          const node = root.derivePath(`m/44'/195'/0'/0/0`);
          const hexAddr = getEvmAddress(Buffer.from(node.publicKey));
          list.push(tronWeb.address.fromHex(hexAddr));
        } else if (coin === 'xrp') {
          const node = root.derivePath(`m/44'/144'/0'/0/0`);
          list.push(getXrpAddress(Buffer.from(node.publicKey)));
        } else if (coin === 'near') {
          const node = root.derivePath(`m/44'/397'/0'/0/0`);
          list.push(Buffer.from(sha256(Buffer.from(node.publicKey))).toString('hex'));
        }
      } 
      else if (wallet === 'safepal') {
        if (coin === 'btc') {
          // ۴ آدرس با فرمت‌های متفاوت (1, 3, bc1q, bc1p)
          const node44 = root.derivePath(`m/44'/0'/0'/0/0`);
          const { address: addr1 } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node44.publicKey), network: networks.btc });
          if (addr1) list.push(addr1);

          const node49 = root.derivePath(`m/49'/0'/0'/0/0`);
          const { address: addr3 } = bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node49.publicKey), network: networks.btc }), network: networks.btc });
          if (addr3) list.push(addr3);

          const node84 = root.derivePath(`m/84'/0'/0'/0/0`);
          const { address: addrbc1q } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node84.publicKey), network: networks.btc });
          if (addrbc1q) list.push(addrbc1q);

          const node86 = root.derivePath(`m/86'/0'/0'/0/0`);
          const { address: addrbc1p } = bitcoin.payments.p2tr({ internalPubkey: Buffer.from(node86.publicKey).slice(1, 33), network: networks.btc });
          if (addrbc1p) list.push(addrbc1p);
        } else if (coin === 'ltc') {
          // آدرس‌های Ltc1 و L
          const node84 = root.derivePath(`m/84'/2'/0'/0/0`);
          const { address: addrLtc1 } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node84.publicKey), network: networks.ltc });
          if (addrLtc1) list.push(addrLtc1);

          const node44 = root.derivePath(`m/44'/2'/0'/0/0`);
          const { address: addrL } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node44.publicKey), network: networks.ltc });
          if (addrL) list.push(addrL);
        } else if (coin === 'bch') {
          // آدرس‌های q و 1
          const node44 = root.derivePath(`m/44'/145'/0'/0/0`);
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node44.publicKey), network: networks.bch });
          if (address) list.push(address);
        } else if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx', 'okb'].includes(coin)) {
          const node = root.derivePath(`m/44'/60'/0'/0/0`);
          list.push(getEvmAddress(Buffer.from(node.publicKey)));
        } else if (coin === 'tron') {
          const node = root.derivePath(`m/44'/195'/0'/0/0`);
          list.push(tronWeb.address.fromHex(getEvmAddress(Buffer.from(node.publicKey))));
        } else if (coin === 'xrp') {
          const node = root.derivePath(`m/44'/144'/0'/0/0`);
          list.push(getXrpAddress(Buffer.from(node.publicKey)));
        } else if (coin === 'near') {
          const node = root.derivePath(`m/44'/397'/0'/0/0`);
          list.push(Buffer.from(sha256(Buffer.from(node.publicKey))).toString('hex'));
        } else if (coin === 'doge') {
          const node = root.derivePath(`m/44'/3'/0'/0/0`);
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: networks.doge });
          if (address) list.push(address);
        }
      }
      else if (wallet === 'electrum') {
        if (coin === 'btc') {
          // آدرس‌های 1, 3, bc1q
          for (const path of ["m/44'/0'/0'/0/0", "m/49'/0'/0'/0/0", "m/84'/0'/0'/0/0"]) {
            const node = root.derivePath(path);
            if (path.includes("44'")) {
              const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: networks.btc });
              if (address) list.push(address);
            } else if (path.includes("49'")) {
              const { address } = bitcoin.payments.p2sh({ redeem: bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: networks.btc }), network: networks.btc });
              if (address) list.push(address);
            } else {
              const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: networks.btc });
              if (address) list.push(address);
            }
          }
        } else if (coin === 'ltc') {
          // آدرس‌های که با L شروع نمی‌شوند (منظور ltc1)
          const node = root.derivePath(`m/84'/2'/0'/0/0`);
          const { address } = bitcoin.payments.p2wpkh({ pubkey: Buffer.from(node.publicKey), network: networks.ltc });
          if (address) list.push(address);
        } else if (coin === 'doge') {
          const node = root.derivePath(`m/44'/3'/0'/0/0`);
          const { address } = bitcoin.payments.p2pkh({ pubkey: Buffer.from(node.publicKey), network: networks.doge });
          if (address) list.push(address);
        }
        // الکتروم EVM ندارد
      }
      else if (wallet === 'metamask') {
        // فقط کوین‌های EVM
        if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx', 'okb'].includes(coin)) {
          const node = root.derivePath(`m/44'/60'/0'/0/0`);
          list.push(getEvmAddress(Buffer.from(node.publicKey)));
        }
      }
      else if (wallet === 'zenhir') {
        if (['eth', 'bnb', 'usdt', 'pepe', 'shiba', 'okx', 'okb'].includes(coin)) {
          const node = root.derivePath(`m/44'/60'/0'/0/0`);
          list.push(getEvmAddress(Buffer.from(node.publicKey)));
        } else if (coin === 'tron') {
          const node = root.derivePath(`m/44'/195'/0'/0/0`);
          list.push(tronWeb.address.fromHex(getEvmAddress(Buffer.from(node.publicKey))));
        }
      }
    } catch (e) {
      // خطای مسیر نادیده گرفته می‌شود
    }
    
    if (list.length > 0) {
      result[coin] = Array.from(new Set(list));
    }
  }
  return result;
        }
