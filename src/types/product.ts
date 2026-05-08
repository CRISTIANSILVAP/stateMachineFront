export interface Product {
  _id: string
  id?: string
  productId?: string
  name: string
  price: number
  stock: number
  createdAt?: string
  updatedAt?: string
}

export interface ProductInput {
  name: string
  price: number
  stock: number
}