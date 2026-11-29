// Saved carts modal with Saved / Autosaved tabs.
(function () {
  "use strict";

  window.SavedCartsModal = {
    name: "SavedCartsModal",
    template: `
      <div v-if="store.savedCartsOpen" class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center transition-opacity duration-200" @click.self="store.closeSavedCarts()">
        <div class="bg-gray-800 rounded-xl w-full max-w-lg max-h-[70vh] flex flex-col overflow-hidden mx-4 border border-gray-700 shadow-2xl">
          <div class="flex items-center justify-between p-4 border-b border-gray-700 shrink-0 rounded-t-xl bg-gray-800 z-10">
            <h3 class="text-lg font-bold flex items-center gap-2">
              <svg class="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
              Saved Carts
            </h3>
            <button class="text-gray-400 hover:text-white text-xl leading-none p-1" @click="store.closeSavedCarts()">&times;</button>
          </div>
          <div class="flex shrink-0">
            <button class="flex-1 py-2.5 text-sm font-semibold transition border-b-2" :class="tabClass('saved')" @click="store.savedCartsTab = 'saved'">Saved</button>
            <button class="flex-1 py-2.5 text-sm font-semibold transition border-b-2" :class="tabClass('autosaved')" @click="store.savedCartsTab = 'autosaved'">Autosaved</button>
          </div>
          <div v-if="store.savedCartsTab === 'saved'" class="shrink-0 px-4 py-3 border-b border-gray-700/60 bg-gray-800/60">
            <div class="flex items-center gap-2">
              <input id="saved-customer-search" type="text" v-model="filterCustomer" class="flex-1 bg-gray-700/80 text-white px-3 py-1.5 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-500" placeholder="Search customer...">
              <button type="button" class="text-xs" :class="hasSavedFilter ? 'text-gray-300 hover:text-white' : 'opacity-40'" :disabled="!hasSavedFilter" @click="clearSavedFilter">Reset</button>
            </div>
            <div v-if="hasSavedFilter" class="mt-2 text-[11px] text-gray-400">{{ filteredSavedCarts.length }} of {{ store.savedCarts.length }} entries</div>
          </div>
          <div v-if="store.savedCartsTab === 'autosaved'" class="shrink-0 px-4 py-3 border-b border-gray-700/60 bg-gray-800/60 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <label for="autosave-date" class="text-xs text-gray-400">Date</label>
              <input id="autosave-date" type="date" v-model="filterDate" class="bg-gray-700/80 text-white px-2 py-1.5 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 [color-scheme:dark]">
              <button type="button" class="ml-auto text-xs" :class="hasFilter ? 'text-gray-300 hover:text-white' : 'opacity-40'" :disabled="!hasFilter" @click="clearFilters">Reset</button>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <label for="autosave-time-from" class="text-xs text-gray-400">Time</label>
              <input id="autosave-time-from" type="time" v-model="filterTimeFrom" class="w-32 bg-gray-700/80 text-white px-2 py-1.5 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 [color-scheme:dark]">
              <span class="text-gray-500">–</span>
              <input id="autosave-time-to" type="time" v-model="filterTimeTo" class="w-32 bg-gray-700/80 text-white px-2 py-1.5 rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 [color-scheme:dark]">
              <span class="text-[11px] text-gray-500">optional</span>
            </div>
            <div v-if="hasFilter" class="text-[11px] text-gray-400">{{ filteredAutosavedCarts.length }} of {{ store.autosavedCarts.length }} entries</div>
          </div>
          <div class="divide-y divide-gray-700/60 overflow-y-auto">
            <template v-if="store.savedCartsTab === 'saved'">
              <div v-if="filteredSavedCarts.length === 0" class="text-center py-8 text-gray-500 text-sm">
                {{ hasSavedFilter ? "No saved carts match the search" : "No saved carts yet" }}
              </div>
              <div v-else v-for="e in filteredSavedCarts" :key="e.id" class="flex items-center justify-between px-4 py-3 hover:bg-gray-700/40 transition">
                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-gray-200 truncate">{{ e.customer || "Unknown" }}</div>
                  <div class="text-xs text-gray-400">{{ e.date || "" }} · {{ (e.items || []).length }} item(s)</div>
                </div>
                <div class="flex items-center gap-1 ml-3">
                  <button class="load-saved-btn text-xs font-medium text-blue-300 hover:text-white bg-blue-700/50 hover:bg-blue-600 px-2.5 py-1.5 rounded-md transition" @click="store.loadSavedCart(e.id)">Load</button>
                  <button class="delete-saved-btn text-xs font-medium text-red-400 hover:text-white bg-red-700/50 hover:bg-red-600 px-2 py-1.5 rounded-md transition" @click="store.deleteSavedCart(e.id)">&times;</button>
                </div>
              </div>
            </template>
            <template v-else>
              <div v-if="filteredAutosavedCarts.length === 0" class="text-center py-8 text-gray-500 text-sm">
                {{ hasFilter ? "No autosaved carts match the filter" : "No autosaved carts yet" }}
              </div>
              <div v-else v-for="e in filteredAutosavedCarts" :key="e.id" class="flex items-center justify-between px-4 py-3 hover:bg-gray-700/40 transition">
                <div class="min-w-0 flex-1">
                  <div class="font-semibold text-gray-200 truncate flex items-center gap-2">
                    <span class="text-[10px] bg-blue-800/60 text-blue-200 px-1.5 py-0.5 rounded uppercase">Auto</span>
                    {{ e.date || "" }}
                  </div>
                  <div class="text-xs text-gray-400">{{ (e.items || []).length }} item(s){{ e.customer ? " · " + e.customer : "" }}</div>
                </div>
                <div class="flex items-center gap-1 ml-3">
                  <button class="load-saved-btn text-xs font-medium text-blue-300 hover:text-white bg-blue-700/50 hover:bg-blue-600 px-2.5 py-1.5 rounded-md transition" @click="store.loadSavedCart(e.id)">Load</button>
                  <button class="delete-saved-btn text-xs font-medium text-red-400 hover:text-white bg-red-700/50 hover:bg-red-600 px-2 py-1.5 rounded-md transition" @click="store.deleteSavedCart(e.id)">&times;</button>
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    `,
    data() {
      return { filterCustomer: "", filterDate: "", filterTimeFrom: "", filterTimeTo: "" };
    },

    computed: {
      hasSavedFilter() {
        return !!this.filterCustomer.trim();
      },
      filteredSavedCarts() {
        var term = this.filterCustomer.trim().toLowerCase();
        if (!term) return store.savedCarts;
        return store.savedCarts.filter(function (e) {
          return String(e.customer || "").toLowerCase().indexOf(term) !== -1;
        });
      },
      hasFilter() {
        return !!(this.filterDate || this.filterTimeFrom || this.filterTimeTo);
      },
      filteredAutosavedCarts() {
        var date = this.filterDate;
        var from = this.timeToMinutes(this.filterTimeFrom);
        var to = this.timeToMinutes(this.filterTimeTo);
        if (!date && from === null && to === null) return store.autosavedCarts;

        return store.autosavedCarts.filter(function (e) {
          var ts = e.updatedAt || 0;
          if (!ts) return false;
          var d = new Date(ts);
          if (date) {
            var localDate = [
              d.getFullYear(),
              String(d.getMonth() + 1).padStart(2, "0"),
              String(d.getDate()).padStart(2, "0")
            ].join("-");
            if (localDate !== date) return false;
          }
          if (from !== null || to !== null) {
            var mins = d.getHours() * 60 + d.getMinutes();
            if (from !== null && to !== null && from > to) {
              if (mins < from && mins > to) return false;
            } else {
              if (from !== null && mins < from) return false;
              if (to !== null && mins > to) return false;
            }
          }
          return true;
        });
      }
    },

    methods: {
      timeToMinutes(value) {
        if (!value) return null;
        var parts = value.split(":");
        var h = parseInt(parts[0], 10);
        var m = parseInt(parts[1], 10);
        if (isNaN(h) || isNaN(m)) return null;
        return h * 60 + m;
      },
      clearFilters() {
        this.filterDate = "";
        this.filterTimeFrom = "";
        this.filterTimeTo = "";
      },
      clearSavedFilter() {
        this.filterCustomer = "";
      },
      tabClass(tab) {
        return store.savedCartsTab === tab
          ? "border-blue-400 text-blue-300"
          : "border-transparent text-gray-400 hover:text-gray-200";
      }
    }
  };
})();