import { FakeStoreApi } from './FakeStoreApi.js';

export function createApiClient(type = 'fakestore') {
  switch (type) {
    case 'fakestore':
      return new FakeStoreApi();
    default:
      return new FakeStoreApi();
  }
}

export { ApiClient } from './ApiClient.js';
export { FakeStoreApi } from './FakeStoreApi.js';
