// console.log( 'registering data-dictionary-bigtab');

this.ckan.module('data-dictionary-bigtab', function (jQuery) {

  return {
    initialize: function () {

      // console.log('Data Dictionary BigTab DataTable Init');
      //
      var callerId = this.el.attr('id');

      // Throw errors to console instead of as an alert()
      $.fn.dataTable.ext.errMode = 'throw';

      var datatable = jQuery('#' + callerId + ' table').DataTable({ 

        paging: false,
        pageLength: 1000,

        scrollX: true,
        scrollY: "",
        scrollCollapse: true,

        fixedColumns: {
          start: 1
        },

        searching: false,
        info: false,
        autoWidth: false,
        columnDefs: [
          {
            targets: 0,
            orderSequence: ['asc', 'desc'] // Don't offer 'return to default order' on default column
          },
        ],

        initComplete: function (settings, json) {

          var api = this.api();
          api.columns().header().each(function (headerElement, index) {

            if( index == 0 ) {
              $(headerElement).attr('data-bs-original-title','Activate to sort Descending');
            } else {
              $(headerElement).attr('data-bs-original-title','Activate to sort Ascending');
            }

            // $(headerElement).attr('aria-sort','none');
            $(headerElement).attr('data-bs-toggle','tooltip');
            $(headerElement).attr('data-bs-trigger','focus');
            $(headerElement).attr('data-bs-placement','top');
            $(headerElement).attr('data-bs-custom-class','twdh-tooltip');
            $(headerElement).addClass( 'twdh-tooltip-span' );
          });

        },

        headerCallback: function (thead, data, start, end, display) {

        }

      });

      jQuery('#' + callerId).addClass('js-initialized');

      datatable.on( 'order', function() {

        var order = datatable.order(); 
        var th = datatable.column(order[0][0]).header(); 
        var new_title = '';

        if( order[0][1] == 'asc' ) {
          new_title = 'Activate to sort Descending';
        } else if( order[0][1] == 'desc' ) {
          /* Check to see if we're in the first column aka default order column */
          if( order[0][0] == 0 ) {
            new_title = 'Activate to sort Ascending';
          } else {
            new_title = 'Activate to return to Default sort order';
          }
        } else {
          new_title = 'Activate to sort Ascending ';
        }

        th.setAttribute('data-bs-original-title', new_title);

        const tooltip = bootstrap.Tooltip.getInstance(th);
        if( tooltip ) {
          tooltip._config.title = new_title;

          if (tooltip.tip) {
            const inner = tooltip.tip.querySelector('.tooltip-inner');
            if (inner) {
              inner.textContent = new_title;
            }
          }
          tooltip.update();
        }
        if( order[0][1] == '' ) {
          datatable.order([0, 'asc']).draw();
        }

      });

      datatable.on( 'order.dt', function() {
        const tbody = document.querySelector('#DataTables_Table_0_wrapper tbody');
        tbody.classList.add('is-sorting');
    
        setTimeout(() => {
          tbody.classList.remove('is-sorting');
        }, 200);


          // Clear aria-sort from all headers
        $(datatable.table().header()).find('th').removeAttr('aria-sort');

        // Apply aria-sort to active sorted column(s)
        datatable.order().forEach(function ([colIdx, dir]) {
          const th = datatable.column(colIdx).header();
          $(th).attr('aria-sort', dir === 'asc' ? 'ascending' : 'descending');
        });

      });


    }

  }

});

document.addEventListener('show.bs.tooltip', function (event) {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
          if (el !== event.target) {
                  const instance = bootstrap.Tooltip.getInstance(el);
                  if (instance) {
                            instance.hide();
                          }
                }
        });
});

$('button[data-bs-toggle="tab"]').on('shown.bs.tab', function (e) {
  // console.log( 'Big Tab Switch' );

  // Automatically find and adjust any DataTable inside the newly visible tab
  $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();


});
