import axios from "axios";

const API_URL = "https://dummyjson.com";

export async function getProducts() {
  const response = await axios.get(`${API_URL}/products?limit=0`);

  return response.data.products;
}

export async function getProductById(id) {
  const response = await axios.get(`${API_URL}/products/${id}`);

  return response.data;
}

export async function getCategories() {
  const response = await axios.get(`${API_URL}/products/category-list`);

  return response.data;
}
