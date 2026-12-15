// Right cart sidebar: cart table, customer/uang inputs, totals and checkout.
(function () {
  "use strict";

  var CART_HIGHLIGHT_MS = 1600;

  window.CartPanel = {
    name: "CartPanel",
    template: `
      <div :class="[
        'fixed top-0 right-0 w-full h-full bg-gray-800/95 backdrop-blur-sm border-l border-gray-700 shadow-2xl flex flex-col z-30 transition-transform duration-300 ease-in-out',
        store.cartOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
      ]" :style="cartStyle">
        <!-- drag handle: full-height divider strip to resize cart width -->
        <div
          class="cart-resizer hidden md:block group absolute top-0 left-0 z-40 h-full w-2.5 cursor-col-resize bg-gray-500 hover:bg-blue-500/80 border-r border-gray-600 transition-colors"
          title="Drag to resize cart"
          @pointerdown="startResize($event)"
          @mousedown="startResize($event)"
          @touchstart="startResize($event)"
        >
          <div class="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-gray-200/60 group-hover:bg-white transition-colors"></div>
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-10 rounded-full bg-gray-800/90 border border-gray-500 flex items-center justify-center shadow-md group-hover:border-blue-400 group-hover:bg-blue-700 transition-colors">
            <div class="flex flex-col gap-1 items-center">
              <span class="block w-0.5 h-0.5 rounded-full bg-gray-200"></span>
              <span class="block w-0.5 h-0.5 rounded-full bg-gray-200"></span>
              <span class="block w-0.5 h-0.5 rounded-full bg-gray-200"></span>
              <span class="block w-0.5 h-0.5 rounded-full bg-gray-200"></span>
              <span class="block w-0.5 h-0.5 rounded-full bg-gray-200"></span>
            </div>
          </div>
        </div>
        <div class="px-3 md:px-5 pt-6 pb-3 border-b border-gray-700/80">
          <h2 class="text-xl font-bold flex items-center gap-2">
            <svg class="w-5 h-5 text-blue-400 hidden md:inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 21h6M12 15v6" />
            </svg>
            <span class="hidden md:inline">Shopping Cart</span>
            <div class="ml-auto flex items-center gap-1">
              <button class="text-xs font-medium text-white bg-green-700 hover:bg-green-600 px-2 py-1 rounded-md transition" :title="'Add custom product (' + store.getShortcutKey('customProd') + ')'" @click="openCustomProduct" data-no-search-focus>
                <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                <span class="mobile-hidden">Custom</span>
              </button>
              <button class="text-xs font-medium text-gray-300 hover:text-white bg-gray-700/50 hover:bg-gray-600 px-2 py-1 rounded-md transition" title="Export cart to clipboard" @click="store.exportCart()">
                <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                <span class="mobile-hidden">Export</span>
              </button>
              <button class="text-xs font-medium text-gray-300 hover:text-white bg-gray-700/50 hover:bg-gray-600 px-2 py-1 rounded-md transition" title="Import cart from clipboard" @click="store.importCart()">
                <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 3v12" /></svg>
                <span class="mobile-hidden">Import</span>
              </button>
              <button class="text-xs font-medium text-emerald-300 hover:text-white bg-emerald-700/50 hover:bg-emerald-600 px-2 py-1 rounded-md transition" :title="'Save cart as new entry (' + store.getShortcutKey('saveCart') + ')'" @click="store.saveNamedCart()">
                <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
                <span class="mobile-hidden">Save</span>
              </button>
              <button class="text-xs font-medium text-blue-300 hover:text-white bg-blue-700/50 hover:bg-blue-600 px-2 py-1 rounded-md transition" :title="'Browse saved carts (' + store.getShortcutKey('loadCart') + ')'" @click="store.openSavedCarts()">
                <svg class="w-5 h-5 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                <span class="mobile-hidden">Load</span>
              </button>
              <button class="text-xs font-normal text-red-400 hover:text-red-300 bg-gray-700/50 hover:bg-red-900/50 px-2.5 py-1 rounded-md transition flex items-center gap-1" :title="'Clear all (' + store.getShortcutKey('clearCart') + ')'" @click="onClearCart">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                <span class="mobile-hidden">Clear</span>
              </button>
              <button class="md:hidden text-gray-400 hover:text-white bg-gray-700/50 hover:bg-gray-600 rounded-lg p-1.5 transition" title="Close cart" @click="store.cartOpen = false">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </h2>
        </div>

        <div class="flex-1 overflow-auto px-0 md:px-4 py-3 cart-scroll" ref="cartScroll">
          <div class="min-w-full">
            <table class="w-full text-sm border-collapse">
              <thead class="bg-gray-700/90 sticky top-0 z-20 backdrop-blur-sm shadow-sm" ref="cartHead">
                <tr class="text-left text-gray-200 font-semibold text-xs uppercase tracking-wider">
                  <th class="px-2 py-2.5 text-center w-6">#</th>
                  <th class="px-2 py-2.5 hidden md:table-cell">Barcode</th>
                  <th class="px-2 py-2.5">Name</th>
                  <th class="px-2 py-2.5 text-center">Qty</th>
                  <th class="px-2 py-2.5 hidden md:table-cell">Unit</th>
                  <th class="px-2 py-2.5">Subtotal</th>
                  <th class="px-2 py-2.5 text-center">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-emerald-300 transition-colors" :title="showProfit ? 'Show info' : 'Show profit'" @click="showProfit = !showProfit">
                      <span>{{ showProfit ? 'Profit' : 'Info' }}</span>
                      <svg class="w-3 h-3 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7h8m0 0l-3-3m3 3l-3 3M16 17H8m0 0l3 3m-3-3l3-3"/></svg>
                    </button>
                  </th>
                  <th class="px-2 py-2.5 text-center">Act</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-700/50">
                <tr
                  v-for="(item, idx) in store.cart"
                  :key="item.barcode"
                  :data-barcode="item.barcode"
                  class="border-b border-gray-700/50 hover:bg-gray-700/30 transition"
                  :class="{
                    dragging: dragFrom === item.barcode,
                    'drag-over': dragOver === item.barcode,
                    'cart-highlight': highlightBarcode === item.barcode
                  }"
                  draggable="true"
                  @dragstart="onDragStart(item, $event)"
                  @dragover.prevent="onDragOver(item)"
                  @dragleave="dragOver = null"
                  @drop.prevent="onDrop(item)"
                  @dragend="onDragEnd"
                >
                  <td class="px-1 py-2.5 text-center w-6">
                    <span class="drag-handle text-gray-400 text-lg leading-none select-none" title="Drag to reorder">⋮</span>
                  </td>
                  <td class="px-2 py-2.5 font-mono text-xs text-gray-300 hidden md:table-cell">
                    <span v-if="item.type === 'custom'" class="text-yellow-400">Custom</span>
                    <template v-else>{{ item.barcode }}</template>
                  </td>
                  <td class="px-2 py-2.5 font-medium text-gray-200">{{ item.name }}</td>
                  <td class="px-2 py-2.5 text-center">
                    <div class="inline-flex items-center gap-1 bg-gray-700/50 rounded-lg shadow-inner">
                      <button class="decrease w-7 h-7 rounded-l-lg bg-gray-700 hover:bg-gray-600 text-white font-bold text-sm" @click="store.cartDec(item.barcode)">−</button>
                      <span class="w-8 text-center text-sm font-semibold">{{ item.qty }}</span>
                      <button class="increase w-7 h-7 rounded-r-lg bg-gray-700 hover:bg-gray-600 text-white font-bold text-sm" @click="store.cartInc(item.barcode)">+</button>
                    </div>
                  </td>
                  <td class="px-2 py-2.5 text-xs text-emerald-300 font-mono hidden md:table-cell">Rp. {{ item.singlePrice.toFixed(2) }}</td>
                  <td class="px-2 py-2.5 font-mono text-emerald-400 font-semibold">Rp. {{ itemSubtotal(item).toFixed(2) }}</td>
                  <td class="px-2 py-2.5 text-center">
                    <button v-if="!showProfit" class="details-btn bg-gray-700/80 hover:bg-gray-600 text-white rounded-md px-2 py-1 text-xs transition-colors shadow-sm" @click="showDetails(item)">📋 Details</button>
                    <span v-else class="font-mono text-emerald-300 font-semibold">Rp. {{ itemProfit(item).toFixed(2) }}</span>
                  </td>
                  <td class="px-2 py-2.5 text-center">
                    <button class="remove-cart-btn bg-red-800/70 hover:bg-red-700 text-white rounded-md w-7 h-7 flex items-center justify-center text-sm font-bold transition shadow-sm" title="Remove item from cart" @click="store.cartRemove(item.barcode)">✖</button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-if="store.cart.length === 0" class="text-center text-gray-500 py-8 text-sm">Cart is empty — add products</div>
        </div>

        <div class="border-t border-gray-700/80 px-3 md:px-5 py-5 bg-gray-800/90 flex-shrink-0">
          <div class="flex justify-between items-center mb-3">
            <label for="customer" class="text-gray-300 text-sm font-medium">Customer</label>
            <input
              type="text"
              id="customer"
              v-model="store.customer"
              class="w-40 text-right bg-gray-700/80 text-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500"
              placeholder="e.g. John"
            >
          </div>
          <div class="flex justify-between items-center text-base font-bold" :class="showProfit ? 'mb-2' : 'mb-4'">
            <span class="text-gray-300">Total</span>
            <button
              type="button"
              class="group flex items-center gap-2 rounded-lg px-2 py-1 -my-1 hover:bg-emerald-500/10 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
              title="Copy total to clipboard"
              @click="copyTotal"
            >
              <svg class="w-4 h-4 text-emerald-300/70 group-hover:text-emerald-200 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span class="text-2xl font-extrabold text-emerald-400 tracking-tight">Rp. {{ cartTotal.toFixed(2) }}</span>
            </button>
          </div>
          <div v-if="showProfit" class="flex justify-between items-center mb-4 text-base font-bold">
            <span class="text-gray-300">Profit</span>
            <span class="text-xl font-extrabold text-emerald-300 tracking-tight">Rp. {{ cartProfit.toFixed(2) }}</span>
          </div>
          <div class="flex justify-between items-center mb-3">
            <label for="uangPembeli" class="text-gray-300 text-sm font-medium">Uang Pembeli</label>
            <input
              type="number"
              id="uangPembeli"
              v-model="store.uangPembeli"
              class="w-40 text-right bg-gray-700/80 text-white px-3 py-2 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              placeholder="e.g. 100000" min="0" inputmode="numeric"
              @focus="$event.target.select()"
            >
          </div>
          <div class="flex justify-between items-center mb-4 text-base font-bold">
            <span class="text-gray-300">Kembalian</span>
            <span class="text-2xl font-extrabold tracking-tight" :class="kembalian < 0 ? 'text-red-400' : 'text-yellow-400'">Rp. {{ kembalian.toFixed(2) }}</span>
          </div>
          <button class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2" @click="store.showThermalReceipt()">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            CheckOut
          </button>
        </div>
      </div>
    `,

    data() {
      return { dragFrom: null, dragOver: null, highlightBarcode: "", showProfit: false };
    },

    computed: {
      cartStyle() {
        return store.isMobile ? { width: "100%" } : { width: store.cartWidth + "%" };
      },
      cartTotal() {
        var t = 0;
        store.cart.forEach(function (item) {
          t += Pricing.compute(item.singlePrice, item.tiers, item.qty).total;
        });
        return t;
      },
      cartProfit() {
        var t = 0;
        store.cart.forEach(function (item) {
          t += (parseFloat(item.profit) || 0) * (parseInt(item.qty, 10) || 0);
        });
        return t;
      },
      kembalian() {
        return (parseFloat(store.uangPembeli) || 0) - this.cartTotal;
      }
    },

    watch: {
      "store.lastAdded": function (last) {
        if (!last || !last.barcode) return;
        this.highlightBarcode = last.barcode;
        var self = this;
        clearTimeout(this._highlightTimer);
        this._highlightTimer = setTimeout(function () { self.clearHighlight(); }, CART_HIGHLIGHT_MS);
        this.$nextTick(function () { self.scrollToBarcode(last.barcode); });
      }
    },

    methods: {
      clearHighlight() {
        this.highlightBarcode = "";
      },
      findRow(barcode) {
        var rows = this.$el.querySelectorAll("tbody tr");
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].getAttribute("data-barcode") === barcode) return rows[i];
        }
        return null;
      },
      scrollToBarcode(barcode) {
        var row = this.findRow(barcode);
        var container = this.$refs.cartScroll;
        if (!row || !container) return;
        var headerH = this.$refs.cartHead ? this.$refs.cartHead.offsetHeight : 0;
        var top = container.scrollTop + (row.getBoundingClientRect().top - container.getBoundingClientRect().top) - headerH - 8;
        var maxTop = Math.max(0, container.scrollHeight - container.clientHeight);
        if (top > maxTop) top = maxTop;
        if (top < 0) top = 0;
        if (typeof container.scrollTo === "function") {
          container.scrollTo({ top: top, behavior: "smooth" });
        } else {
          container.scrollTop = top;
        }
      },
      openCustomProduct() {
        store.customName = "";
        store.customSubtotal = "";
        store.customModalOpen = true;
      },
      onClearCart() {
        if (store.cart.length === 0) return;
        if (!confirm("Clear all items from cart?")) return;
        store.clearCart();
        store.showToast("🗑️ Cart cleared");
        this.$nextTick(function () {
          var input = document.querySelector('input[placeholder="Search by barcode or name..."]');
          if (input) { input.focus(); input.select(); }
        });
      },
      copyTotal() {
        var text = this.cartTotal.toFixed(2).replace(/\.00$/, "");
        var copied = function () { store.showToast("📋 Total copied: " + text); };
        var fallback = function () {
          var field = document.createElement("textarea");
          field.value = text;
          field.setAttribute("readonly", "");
          field.style.position = "fixed";
          field.style.opacity = "0";
          document.body.appendChild(field);
          field.select();
          var ok = false;
          try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
          document.body.removeChild(field);
          if (ok) copied(); else store.showToast("❌ Failed to copy to clipboard");
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(copied).catch(fallback);
        } else {
          fallback();
        }
      },
      itemSubtotal(item) {
        return Pricing.compute(item.singlePrice, item.tiers, item.qty).total;
      },
      itemProfit(item) {
        return (parseFloat(item.profit) || 0) * (parseInt(item.qty, 10) || 0);
      },
      showDetails(item) {
        var res = Pricing.compute(item.singlePrice, item.tiers, item.qty);
        var lines = Pricing.breakdownLines(res.breakdown);
        var subtotal = res.total;
        alert("🧾 PRICE BREAKDOWN — " + item.name + " (QTY: " + item.qty + ")\n\n" + lines.join("\n") + "\n────────────────\n💰 SUBTOTAL: Rp. " + subtotal.toFixed(2));
      },
      onDragStart(item, event) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", item.barcode);
        this.dragFrom = item.barcode;
      },
      onDragOver(item) {
        this.dragOver = item.barcode;
      },
      onDrop(item) {
        if (this.dragFrom && this.dragFrom !== item.barcode) {
          store.reorderCart(this.dragFrom, item.barcode);
        }
        this.dragOver = null;
        this.dragFrom = null;
      },
      onDragEnd() {
        this.dragOver = null;
        this.dragFrom = null;
      },
      startResize(event) {
        if (this._resizing) return;
        this._resizing = true;
        var self = this;
        var startX = event.clientX != null ? event.clientX : (event.touches && event.touches[0] ? event.touches[0].clientX : 0);
        var startWidth = store.cartWidth;
        if (event.preventDefault) event.preventDefault();
        document.body.style.cursor = "col-resize";
        document.body.style.userSelect = "none";
        var maxWidth = store.isMobile ? 100 : 60;
        var pos = function (e) {
          return e.clientX != null ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
        };
        var moves = ["pointermove", "mousemove", "touchmove"];
        var ups = ["pointerup", "mouseup", "touchend", "touchcancel"];
        var onMove = function (e) {
          var newPx = (startWidth / 100) * window.innerWidth + (startX - pos(e));
          var pct = Math.max(25, Math.min(maxWidth, (newPx / window.innerWidth) * 100));
          store.cartWidth = Math.round(pct);
        };
        var cleanup = function () {
          if (!self._resizing) return;
          self._resizing = false;
          document.body.style.cursor = "";
          document.body.style.userSelect = "";
          moves.forEach(function (n) { window.removeEventListener(n, onMove); });
          ups.forEach(function (n) { window.removeEventListener(n, cleanup); });
          self._resizeCleanup = null;
        };
        self._resizeCleanup = cleanup;
        moves.forEach(function (n) { window.addEventListener(n, onMove, { passive: true }); });
        ups.forEach(function (n) { window.addEventListener(n, cleanup); });
      }
    },
    beforeUnmount() {
      clearTimeout(this._highlightTimer);
      if (this._resizeCleanup) this._resizeCleanup();
    }
  };
})();