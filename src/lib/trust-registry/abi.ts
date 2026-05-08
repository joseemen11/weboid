export const trustedListAbi = [
  {
    type: "function",
    name: "entities",
    stateMutability: "view",
    inputs: [
      {
        name: "issuer",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "did",
        type: "string",
      },
      {
        name: "hash",
        type: "string",
      },
      {
        name: "expires",
        type: "uint256",
      },
      {
        name: "status",
        type: "uint8",
      },
    ],
  },
] as const;
