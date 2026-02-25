import { axios_instance } from '../axios/axios-instance';

export const createContactAPI = async ({ data }) => {
  try {
    const response = await axios_instance.post(
      '/api/v1/blogs-mela/create-contact',
      data
    );
    return response.data.data;
  } catch (error) {
    console.error('API error details:', error.response?.data);
    throw error;
  }
};

export const getAllContactMessageAPI = async () => {
  const response = await axios_instance.get('/api/v1/blogs-mela/show-contact');
  return response.data;
};
