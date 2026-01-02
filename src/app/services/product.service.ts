import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Product } from '../common/product';
import { map } from 'rxjs/operators';
import { ProductCategory } from '../common/product-category';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  


  //private baseUrl = 'http://localhost:8080/api/products?size=100';

    private baseUrl = 'http://localhost:8080/api/products';
  private categoryUrl = 'http://localhost:8080/api/product-category';

  constructor(private httpClient: HttpClient) { }

 

    getProductCategories(): Observable<ProductCategory[]> {

    return this.httpClient.get<GetResponseProductCategory>(this.categoryUrl).pipe(
      map(response => response._embedded.productCategory)
    );
  }

   getProductList(thisCategoryId: number): Observable<Product[]> {
    // Make an HTTP GET request to the backend API to fetch products

    const url = `${this.baseUrl}/search/findByCategoryId?id=${thisCategoryId}`;
   
     return this.getProducts(url);
  }


  getProductListPaginated(thisCategoryId: number, page: number, size: number): Observable<GetResponseProducts> {
    // Make an HTTP GET request to the backend API to fetch products

    const url = `${this.baseUrl}/search/findByCategoryId?id=${thisCategoryId}&page=${page}&size=${size}`;

      return this.httpClient.get<GetResponseProducts>(url);
  }


  searchProducts(theKeyword: string) : Observable<Product[]> {
    const url = `${this.baseUrl}/search/findByNameContaining?name=${theKeyword}`;

   return this.getProducts(url);
}

  searchProductListPaginated(keyword: string, page: number, size: number): Observable<GetResponseProducts> {
    // Make an HTTP GET request to the backend API to fetch products

    const url = `${this.baseUrl}/search/findByNameContaining?name=${keyword}&page=${page}&size=${size}`;

      return this.httpClient.get<GetResponseProducts>(url);
  }

  private getProducts(url: string): Observable<Product[]> {
    return this.httpClient.get<GetResponseProducts>(url).pipe(
      map(response => response._embedded.products)
    );
  }

 

  getProduct(theProductId: number) : Observable<Product> {

    // need to build URL based on product ID
    const url = `${this.baseUrl}/${theProductId}`;
    return this.httpClient.get<Product>(`${this.baseUrl}/${theProductId}`);
  }

}


interface GetResponseProducts {
  _embedded: {
    products: Product[];
  },
  page: {
    size: number,
    totalElements: number,
    totalPages: number,
    number: number
  }
}

interface GetResponseProductCategory {
  _embedded: {
    productCategory: ProductCategory[];
  }
}