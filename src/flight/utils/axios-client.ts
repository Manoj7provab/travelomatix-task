import axios from 'axios';

const client = axios.create({
  timeout: 30000,
});

client.interceptors.request.use(cfg => {
  
  return cfg;
});

client.interceptors.response.use(
  res => res,
  err => {
    
    return Promise.reject(err);
  },
);

export default client;
