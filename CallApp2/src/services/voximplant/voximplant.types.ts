export type VoxNode = {
  id: string;
  label: string;
};

export type LoginParams = {
  username: string;
  password: string;
  nodeId: string;
};

export type LoginResult = {
  displayName: string;
};