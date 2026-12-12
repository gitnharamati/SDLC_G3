import {levelGraphic, departmentGraphic} from './catalogue-graphics';
import { CheckoutComponent } from './checkout.component';
import { CartService } from './cart.service';
import { cents, filterProducts } from './storefront-rules';
import { AfterViewInit, Component, HostListener, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminComponent } from './admin.component';
import { CatalogueService, Product } from './catalogue.service';

type Filter = 'search' | 'category' | 'room' | 'minimum' | 'maximum';
const initial = new URLSearchParams(window.location.search);
@Component({
  selector: 'app-root', standalone: true,
  imports: [NgTemplateOutlet, CurrencyPipe, FormsModule, AdminComponent, CheckoutComponent], templateUrl: './app.component.html'
})
export class AppComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly http = inject(HttpClient);
  readonly adminSignedIn = signal(false);
  readonly cart = inject(CartService);
  readonly isCartPage = signal(window.location.pathname.replace(/\/$/, '') === '/cart');
  readonly isResultsPage = window.location.pathname === '/shop' || initial.size > 0;
  readonly filtersOpen = signal(false);
  readonly searchError = signal('');
  private searchMessageTimer?: number;
  readonly showBackToTop = signal(window.scrollY > 480);
  readonly backToTopBottom = signal(20);
  private pageResize?: ResizeObserver;
  readonly filterCount = computed(() => this.category().length + this.room().length + Number(!!this.minimum()) + Number(!!this.maximum()) + Number(this.sort() !== 'relevance'));
  readonly sort = signal(initial.get('sort') || 'relevance');
  readonly quantity = signal<number | null>(1);
  readonly added = signal('');
  readonly isAdmin = ['/admin','/staff'].includes(window.location.pathname.replace(/\/$/, ''));
  readonly isCataloguePage=window.location.pathname.replace(/\/$/,'')==='/catalogue';
  readonly hierarchy=signal<any[]>([]);
  readonly grouped=computed(()=>this.hierarchy().map(d=>({...d,categories:d.categories.map((c:any)=>({...c,rooms:c.subcategories.map((r:any)=>({...r,products:this.products().filter(p=>p.roomId===r.id).sort((a,b)=>Number(this.totalStock(a)===0)-Number(this.totalStock(b)===0)||a.name.localeCompare(b.name))})).filter((r:any)=>r.products.length)})).filter((c:any)=>c.rooms.length)})).filter(d=>d.categories.length));
  graphic=levelGraphic;
  departmentGraphic=departmentGraphic;
  graphicFailed(event:Event){const img=event.target as HTMLImageElement;if(img.dataset['fallback'])img.hidden=true;else{img.dataset['fallback']='1';img.src=levelGraphic(0);}}
  jumpToCategory(event:Event,id:number){event.preventDefault();const target=document.getElementById('catalogue-category-'+id);window.history.replaceState(null,'','#catalogue-category-'+id);target?.focus({preventScroll:true});target?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
  categoryCount(c:any){return c.rooms.reduce((n:number,r:any)=>n+r.products.length,0);}
  readonly selection=signal<Record<number,{size:string;colour:string}>>({});
  readonly selectionBusy=signal(false);readonly multiMessage=signal('');
  private readonly selectionNoticeTimer=effect(onCleanup=>{if(this.multiMessage()){const timer=window.setTimeout(()=>this.multiMessage.set(''),7000);onCleanup(()=>window.clearTimeout(timer));}});
  selectedCount=computed(()=>Object.keys(this.selection()).length);
  optionsFor(p:Product,type:string){return [...new Set(p.variants.flatMap(v=>v.options.filter(o=>o.name===type).map(o=>o.value)))];}
  toggleSelected(p:Product,event?:Event){const current={...this.selection()};if(current[p.id])delete current[p.id];else{if(this.selectedCount()>=20){if(event?.target)(event.target as HTMLInputElement).checked=false;this.multiMessage.set('You can add up to 20 items at a time.');return;}const sizes=this.optionsFor(p,'Size'),colours=this.optionsFor(p,'Colour');current[p.id]={size:sizes.length===1?sizes[0]:'',colour:colours.length===1?colours[0]:''};}this.selection.set(current);}
  selectMultiOption(id:number,type:'size'|'colour',value:string){this.selection.update(s=>({...s,[id]:{...s[id],[type]:value}}));}
  selectedVariant(p:Product){const s=this.selection()[p.id];return p.variants.find(v=>v.options.some(o=>o.name==='Size'&&o.value===s?.size)&&v.options.some(o=>o.name==='Colour'&&o.value===s?.colour));}
  optionAvailable(p:Product,type:'Size'|'Colour',value:string){const s=this.selection()[p.id];return p.variants.some(v=>v.stock>0&&v.options.some(o=>o.name===type&&o.value===value)&&v.options.some(o=>o.name===(type==='Size'?'Colour':'Size')&&(!(type==='Size'?s?.colour:s?.size)||o.value===(type==='Size'?s?.colour:s?.size))));}
  incomplete=computed(()=>this.products().filter(p=>this.selection()[p.id]&&!this.selectedVariant(p)?.stock).length);
  async addSelected(){
    if(this.selectionBusy()||this.incomplete()||this.cart.busy())return;
    this.selectionBusy.set(true);this.multiMessage.set('');
    const selected=this.products().filter(p=>this.selection()[p.id]);let count=0;const notes:string[]=[];
    try{for(const p of selected){const v=this.selectedVariant(p);
      if(v&&await this.cart.add(p.id,v.id,1,p.priceCents)){this.selection.update(s=>{const next={...s};delete next[p.id];return next;});count++;}
      else notes.push(p.name+': '+this.cart.error());
    }this.multiMessage.set(count+' items added to your cart. '+notes.join(' '));}
    finally{this.selectionBusy.set(false);}
  }
  readonly isCheckoutPage = window.location.pathname.replace(/\/$/, '') === '/checkout';
  readonly isProductPage = window.location.pathname.startsWith('/products/');
  private readonly productId = /^\/products\/(\d+)\/?$/.exec(window.location.pathname)?.[1];
  private readonly catalogue = inject(CatalogueService);
  readonly products = signal<Product[]>([]);
  readonly categories = signal<{ id: number; name: string }[]>([]);
  readonly rooms = signal<string[]>([]);
  readonly loading = signal(true); readonly error = signal('');
  readonly search = signal(initial.get('search') || '');
  readonly category = signal<string[]>(initial.getAll('category'));
  readonly room = signal<string[]>(initial.getAll('room'));
  readonly minimum = signal(initial.get('minimum') || '');
  readonly maximum = signal(initial.get('maximum') || '');
  readonly chosenPhotos = signal<Record<number, string>>({});
  readonly brokenPhotos = signal<string[]>([]);
  readonly size = signal(''); readonly colour = signal('');
  readonly product = computed(() => this.products().find(p => p.id === Number(this.productId)) || null);
  readonly sizes = computed(() => this.optionValues('Size'));
  readonly colours = computed(() => this.optionValues('Colour'));
  readonly chosenVariant = computed(() => this.product()?.variants.find(v =>
    v.options.some(o => o.name === 'Size' && o.value === this.size()) &&
    v.options.some(o => o.name === 'Colour' && o.value === this.colour())));
  readonly priceError = computed(() => {
    const low = this.cents(this.minimum()), high = this.cents(this.maximum());
    if (Number.isNaN(low) || Number.isNaN(high)) return 'Enter prices of zero or more, using up to two decimal places.';
    return low !== null && high !== null && low > high ? 'Minimum price must not exceed maximum price.' : '';
  });
  readonly filtered = computed(() => filterProducts(this.products(), {
    search:this.search(), category:this.category(), room:this.room(), minimum:this.minimum(),maximum:this.maximum(),sort:this.sort()
  }));
  readonly activeFilters = computed(() => [
    ...this.category(), ...this.room(), this.minimum() ? 'Minimum $'+this.minimum() : '', this.maximum() ? 'Maximum $'+this.maximum() : ''
  ].filter(Boolean).join(' · '));
  readonly selectionMessage = computed(() => {
    if (!this.size() || !this.colour()) return !this.size() && !this.colour()
      ? 'Choose a size and colour to add this item to your cart' : !this.size()
      ? 'Choose a size to add this item to your cart' : 'Choose a colour to add this item to your cart';
    const v = this.chosenVariant();
    if (!v || !v.stock) return 'Out of stock for this combination';
    return `${v.stock} in stock for ${this.size()}, ${this.colour()}`;
  });
  readonly quantityError = computed(() => {
    const stock = this.chosenVariant()?.stock || 0, qty = this.quantity();
    return stock && (qty === null || !Number.isSafeInteger(qty) || qty < 1 || qty > stock) ? `Quantity can be 1 to ${stock}` : '';
  });
  readonly shopLink = computed(() => '/shop'+this.queryString()+'#collection');
  ngOnInit() {
    if (!this.isAdmin) {
      this.load();
      this.checkAdminSession();
      window.addEventListener('focus', () => this.checkAdminSession());
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) this.checkAdminSession();
      });
    }
    if (this.isCartPage()) void this.cart.refresh();
    window.addEventListener('popstate', () => window.location.reload());
  }
  ngAfterViewInit() {
    this.pageResize = new ResizeObserver(() => this.updateScrollControls());
    this.pageResize.observe(document.body);
  }
  @HostListener('window:scroll')
  updateScrollPosition() {
    this.clearSearchMessage();
    this.updateScrollControls();
  }
  @HostListener('window:resize')
  updateScrollControls() {
    this.showBackToTop.set(window.scrollY > 480);
    const footerTop = document.querySelector('footer')?.getBoundingClientRect().top ?? window.innerHeight;
    this.backToTopBottom.set(Math.min(window.innerHeight - 80, Math.max(20, window.innerHeight - footerTop + 16)));
  }
  private scrollBehaviour(): ScrollBehavior {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
  }
  exploreCollection(event: MouseEvent) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById('collection-products');
    if (!target) return;
    event.preventDefault();
    window.history.replaceState(null, '', window.location.pathname + window.location.search + '#collection-products');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: this.scrollBehaviour(), block: 'start' });
  }
  backToTop() {
    document.getElementById('page-top')?.focus({ preventScroll: true });
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: this.scrollBehaviour() });
  }
  private checkAdminSession() {
    this.http.get('/api/admin/session').subscribe({
      next: () => this.adminSignedIn.set(true),
      error: () => this.adminSignedIn.set(false)
    });
  }
  load() {
    this.loading.set(true); this.error.set('');
    forkJoin({ products: this.catalogue.getProducts(), catalogue: this.catalogue.getCatalogue() }).subscribe({
      next: result => {
        this.products.set(result.products.products);this.hierarchy.set(result.catalogue.departments);if(this.isCataloguePage)document.title='Catalogue | Home Décor';
        const categories = result.catalogue.departments.flatMap(d => d.categories);
        this.categories.set(categories.map(c => ({id:c.id,name:c.name})));
        this.rooms.set([...new Set(categories.flatMap(c => c.subcategories.map(r => r.name)))].sort());
        const single = (values: string[]) => values.length === 1 ? values[0] : '';
        this.size.set(single(this.sizes())); this.colour.set(single(this.colours()));
        this.loading.set(false);
        if (this.isProductPage) document.title = (this.product()?.name || 'Product unavailable') + ' | Home Décor';
      },
      error: () => { this.error.set('We could not load the catalogue. Please try again.'); this.loading.set(false); }
    });
  }
  ngOnDestroy() {
    this.pageResize?.disconnect();
    window.clearTimeout(this.searchMessageTimer);
  }
  clearSearchMessage() {
    window.clearTimeout(this.searchMessageTimer);
    this.searchMessageTimer = undefined;
    this.searchError.set('');
  }
  private showSearchMessage(message: string) {
    this.clearSearchMessage();
    this.searchError.set(message);
    this.searchMessageTimer = window.setTimeout(() => this.clearSearchMessage(), 5000);
  }
  @HostListener('document:keydown.escape')
  dismissSearchError() {
    if (!this.searchError()) return;
    this.clearSearchMessage();
    document.getElementById('header-search')?.focus({ preventScroll: true });
  }
  submitSearch(value: string) {
    const term = value.trim();
    if (!term) {
      this.showSearchMessage('Try a product name or material, like cotton or linen.');
      document.getElementById('header-search')?.focus({ preventScroll: true });
      return;
    }
    if (term.length === 1) {
      this.showSearchMessage('Enter at least 2 characters to search.');
      return;
    }
    this.clearSearchMessage();
    const query = new URLSearchParams();
    if (term) query.set('search', term);
    // Explicit navigation is needed because Angular intercepts form submits.
    // A new global search starts without filters from the previous query.
    window.location.assign('/shop' + (query.size ? '?' + query.toString() : '') + '#collection');
  }
  applyFilters() {
    if (this.priceError()) return;
    this.updateUrl(); this.closeFilters();
  }
  closeFilters() {
    this.filtersOpen.set(false);
    document.getElementById('filter-sort-toggle')?.focus({ preventScroll: true });
  }
  private cents = cents;
  setFilter(key: Filter, value: string) {
    if (key === 'category' || key === 'room') this[key].set(value ? [value] : []);
    else this[key].set(String(value ?? ''));
    this.updateUrl();
  }
  toggleFilter(key: 'category' | 'room', value: string) {
    this[key].update(values => values.includes(value) ? values.filter(v => v !== value) : [...values, value]);
    this.updateUrl();
  }
  updateUrl() { window.history.replaceState(null, '', '/shop'+this.queryString()+'#collection'); }
  clearFilters() {
    this.category.set([]); this.room.set([]); this.minimum.set(''); this.maximum.set(''); this.sort.set('relevance');
    this.updateUrl();
  }
  private queryString() {
    const query = new URLSearchParams();
    for (const key of ['search','minimum','maximum'] as const) if (this[key]()) query.set(key,this[key]());
    for (const key of ['category','room'] as const) for (const value of this[key]()) query.append(key,value);
    if (this.sort() !== 'relevance') query.set('sort',this.sort());
    return query.size ? '?' + query.toString() : '';
  }
  optionEnabled(type: string, value: string) {
    return this.product()?.variants.some(v => v.stock > 0 && v.options.some(o => o.name === type && o.value === value)) || false;
  }
  selectOption(type: 'Size' | 'Colour', value: string) {
    (type === 'Size' ? this.size : this.colour).set(value); this.added.set('');
  }
  async addToCart() {
    const p = this.product(), v = this.chosenVariant(), qty = this.quantity();
    if (!p || !v?.stock || !qty || this.quantityError()) return;
    if (await this.cart.add(p.id,v.id,qty,p.priceCents)) this.added.set(`Added ${p.name}, ${this.size()}, ${this.colour()} to your cart.`);
  }
  async updateCartQuantity(variantId: number, field: HTMLInputElement) {
    await this.cart.update(variantId, field.valueAsNumber);
    const item = this.cart.items().find(line => line.variantId === variantId);
    if (item) field.value = String(item.qty);
  }
  openCart(event: Event) {
    event.preventDefault(); this.isCartPage.set(true);this.selection.set({}); this.added.set('');
    window.history.pushState(null,'','/cart'); document.title = 'Cart | Home Décor';
    window.scrollTo({top:0}); void this.cart.refresh();
  }
  swipeStart = 0;
  swipePhoto(event: TouchEvent) {
    const item = this.product();
    if (!item || item.photos.length < 2) return;
    const distance = event.changedTouches[0].clientX - this.swipeStart;
    if (Math.abs(distance) < 50) return;
    const photos = item.photos.filter(p => !this.brokenPhotos().includes(p));
    const current = photos.indexOf(this.photoFor(item));
    if (photos.length) this.choosePhoto(item,photos[(current + (distance < 0 ? 1 : photos.length-1)) % photos.length]);
  }
  productLink(id: number) { return '/products/'+id+this.queryString(); }
  categoryLink(name: string) { return '/shop?category='+encodeURIComponent(name)+'#collection'; }
  private optionValues(name: string) {
    return [...new Set(this.product()?.variants.flatMap(v => v.options.filter(o => o.name === name).map(o => o.value)) || [])];
  }
  photoFor(product: Product) { return this.chosenPhotos()[product.id] || product.photos.find(photo => !this.brokenPhotos().includes(photo)) || ''; }
  choosePhoto(product: Product, photo: string) { this.chosenPhotos.update(photos => ({ ...photos, [product.id]: photo })); }
  photoFailed(product: Product, photo: string) {
    this.brokenPhotos.update(photos => photos.includes(photo) ? photos : [...photos, photo]);
    this.chosenPhotos.update(photos => { const copy = { ...photos }; delete copy[product.id]; return copy; });
  }
  totalStock(product: Product) { return product.variants.reduce((sum, v) => sum + v.stock, 0); }
}
