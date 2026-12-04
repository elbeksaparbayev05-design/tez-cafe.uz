export type CategoryId =
  | 'all'
  | 'burger'
  | 'pizza'
  | 'pasta'
  | 'salad'
  | 'desserts'
  | 'drinks';

export interface CategoryItem {
  id: Exclude<CategoryId, 'all'>;
  name: string;
  image: string;
  itemCount: number;
}

export interface Dish {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  prepTime: string;
  calories: string;
  ingredients: string[];
  isPopular?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
  rating: number;
}
