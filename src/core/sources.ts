export interface Source {
  id: string;
  coin: string[];
  buildUrl: (address: string) => string;
  parseBalance: (json: any) => number;
  label: string;
}

export const PUBLIC_SOURCES: Record<string, Source[]> = {
  btc: [
    { id: 'mempool', coin: ['btc'], label: 'mempool.space', buildUrl: a => `https://mempool.space/api/address/${a}`, parseBalance: j => (j.chain_stats?.funded_txo_sum - j.chain_stats?.spent_txo_sum || 0) / 1e8 },
    { id: 'blockstream', coin: ['btc'], label: 'blockstream', buildUrl: a => `https://blockstream.info/api/address/${a}`, parseBalance: j => (j.chain_stats?.funded_txo_sum - j.chain_stats?.spent_txo_sum || 0) / 1e8 },
    { id: 'blockchain', coin: ['btc'], label: 'blockchain.info', buildUrl: a => `https://blockchain.info/q/addressbalance/${a}`, parseBalance: j => Number(j) / 1e8 },
    { id: 'blockcypher', coin: ['btc'], label: 'blockcypher', buildUrl: a => `https://api.blockcypher.com/v1/btc/main/addrs/${a}/balance`, parseBalance: j => (j.balance || 0) / 1e8 },
    { id: 'btccom', coin: ['btc'], label: 'btc.com', buildUrl: a => `https://chain.api.btc.com/v3/address/${a}`, parseBalance: j => (j.data?.balance || 0) / 1e8 }
  ],
  eth: [
    { id: 'etherscan', coin: ['eth','bnb','usdt','pepe','shiba'], label: 'etherscan', buildUrl: a => `https://api.etherscan.io/api?module=account&action=balance&address=${a}&tag=latest`, parseBalance: j => Number(j.result || 0) / 1e18 },
    { id: 'blockscout', coin: ['eth'], label: 'blockscout', buildUrl: a => `https://eth.blockscout.com/api/v2/addresses/${a}`, parseBalance: j => Number(j.coin_balance || 0) / 1e18 },
    { id: 'goldrush', coin: ['eth','bnb','usdt','pepe','shiba'], label: 'goldrush', buildUrl: a => `https://api.covalenthq.com/v1/1/address/${a}/balances_v2/`, parseBalance: j => (j.data?.items || []).reduce((s: number, i: any) => s + Number(i.balance || 0) / Math.pow(10, i.contract_decimals || 18), 0) }
  ],
  tron: [
    { id: 'tronscan', coin: ['tron'], label: 'tronscan', buildUrl: a => `https://apilist.tronscanapi.com/api/account?address=${a}`, parseBalance: j => (j.balance || 0) / 1e6 },
    { id: 'trongrid', coin: ['tron'], label: 'trongrid', buildUrl: a => `https://api.trongrid.io/v1/accounts/${a}`, parseBalance: j => (j.data?.[0]?.balance || 0) / 1e6 }
  ],
  xrp: [
    { id: 'xrpscan', coin: ['xrp'], label: 'xrpscan', buildUrl: a => `https://api.xrpscan.com/api/v1/account/${a}`, parseBalance: j => Number(j.xrpBalance || 0) }
  ],
  doge: [
    { id: 'dogechain', coin: ['doge'], label: 'dogechain', buildUrl: a => `https://dogechain.info/api/v1/address/balance/${a}`, parseBalance: j => Number(j.balance || 0) }
  ],
  ltc: [
    { id: 'ltcspace', coin: ['ltc'], label: 'litecoinspace', buildUrl: a => `https://litecoinspace.org/api/address/${a}`, parseBalance: j => (j.chain_stats?.funded_txo_sum - j.chain_stats?.spent_txo_sum || 0) / 1e8 }
  ],
  bch: [
    { id: 'bchinfo', coin: ['bch'], label: 'bch.info', buildUrl: a => `https://api.fullstack.cash/v5/electrumx/balance/${a}`, parseBalance: j => Number(j.balance || 0) / 1e8 }
  ],
  near: [
    { id: 'nearrpc', coin: ['near'], label: 'near rpc', buildUrl: a => `https://rpc.mainnet.near.org`, parseBalance: j => Number(j.result?.amount || 0) / 1e24 }
  ]
};