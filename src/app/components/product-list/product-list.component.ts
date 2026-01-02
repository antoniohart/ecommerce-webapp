import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CartItem } from 'src/app/common/cart-item';
import { Product } from 'src/app/common/product';
import { CartService } from 'src/app/services/cart.service';
import { ProductService } from 'src/app/services/product.service';


@Component({
  selector: 'app-product-list',
  templateUrl: './product-list-grid.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {

  products: Product[] = [];
  currentCategoryId: number = 1; // Default category ID, can be changed based on routing
  previousCategoryId: number = 1;  
  searchMode: boolean = false;

  //pagination properties
  pageNumber: number = 1;
  pageSize: number = 5;
  totalElements: number = 0; 

  previousKeyword: string = "";
 


  constructor(private productService: ProductService ,private cartService: CartService, private route: ActivatedRoute) { }

  ngOnInit() {
    // Subscribe to route parameter changes to update the product list
    this.route.paramMap.subscribe(() => {
     
      this.listProducts();
    })


  
 
  } 

  /**
   * Fetches the product list based on the current category ID.
   * If no category ID is provided, it defaults to 1.
   */
  listProducts() {
    // Check if we are in search mode
     this.searchMode = this.route.snapshot.paramMap.has('keyword');
      if (this.searchMode) {
        this.handleSearchProducts();
      } else {
        this.handleListProducts();
      }

  
  }

  handleSearchProducts() {
    const theKeyword: string = this.route.snapshot.paramMap.get('keyword')!;


    //if we have a different keyword than previous
    //then set the page number to 1

    if (this.previousKeyword != theKeyword) {
      this.pageNumber = 1;
    }

    //keep track of the keyword if we have changed
    this.previousKeyword = theKeyword;

    console.log(`keyword=${theKeyword}, pageNumber=${this.pageNumber}`);


    // Now search for the products using keyword
    this.productService.searchProductListPaginated(theKeyword, this.pageNumber - 1, this.pageSize).subscribe(
       this.processResult()
    )
  } 

  handleListProducts() {

    const hasCategoryId : boolean  = this.route.snapshot.paramMap.has('id');

    console.log("Has category ID: " +hasCategoryId);

    if (hasCategoryId) {
      this.currentCategoryId = +this.route.snapshot.paramMap.get('id')!; // Convert to number
   
    } else {
      this.currentCategoryId = 1; // Default category ID if not provided
    }

    //check if we have a different category than previous
    //Note: Angular will reuse a component if it is currently being viewed

    //if we have a different category id than previous
    //then set the page number back to 1

    if (this.currentCategoryId != +this.route.snapshot.paramMap.get('id')!) {     
      this.pageNumber = 1;
    }

    this.previousCategoryId = this.currentCategoryId;
    
    console.log(`Current Category ID: ${this.currentCategoryId}, Page Number: ${this.pageNumber}`);





    // Fetch products for the current category ID
    this.productService.getProductListPaginated(this.currentCategoryId, this.pageNumber-1, this.pageSize).subscribe(
      this.processResult()
    )
  }


  processResult() {
     return (data:any) => {
        this.products = data._embedded.products;
        this.totalElements = data.page.totalElements;    
        this.pageSize = data.page.size;
        this.pageNumber = data.page.number + 1; // Adjust for zero-based index
        console.log('Products fetched:', this.products);
        console.log('Total elements:', this.totalElements);
        console.log('Page size:', this.pageSize);
        console.log('Current page number:', this.pageNumber);
      }
  }

  updatePageSize(pageSize: string) {
    // + is used to convert string to number
    this.pageSize = +pageSize;
    this.pageNumber = 1;
    this.listProducts();
  }

  addToCart(theProduct: Product) {
    console.log(`Adding to cart: ${theProduct.name}, ${theProduct.unitPrice}`);

    const theCartItem = new CartItem(theProduct); 

    this.cartService.addToCart(theCartItem);

   // this.productService.addToCart(theProduct);
  }


}
