import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AppComponent } from './app.component';
import { ROUTES } from './app.routes';

@NgModule({
  imports: [BrowserModule, CommonModule, HttpClientModule, RouterModule.forRoot(ROUTES)],
  declarations: [AppComponent],
  bootstrap: [AppComponent]
})
export class AppModule {}
