import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/hotels/pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'hotels',
    loadComponent: () => import('./features/hotels/pages/hotel-list/hotel-list.component').then(m => m.HotelListComponent)
  },
  {
    path: 'hotels/:id',
    loadComponent: () => import('./features/hotels/pages/hotel-detail/hotel-detail.component').then(m => m.HotelDetailComponent)
  },
  {
    path: 'book/:hotelId',
    loadComponent: () => import('./features/bookings/pages/checkout/checkout.component').then(m => m.CheckoutComponent)
  },
  {
    path: 'booking-confirmation',
    loadComponent: () => import('./features/bookings/pages/confirmation/confirmation.component').then(m => m.ConfirmationComponent)
  },
  {
    path: 'manage-booking',
    loadComponent: () => import('./features/manage-booking/pages/manage-booking/manage-booking.component').then(m => m.ManageBookingComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
