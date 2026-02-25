import { axios_instance } from '../axios/axios-instance';

export const userRegisterAPI = async (data) => {
  const response = await axios_instance.post(
    '/api/v1/blogs-mela/auth/register',
    data
  );
  return response.data;
};

export const userLoginAPI = async (data) => {
  const response = await axios_instance.post(
    '/api/v1/blogs-mela/auth/login',
    data
  );
  return response.data;
};
