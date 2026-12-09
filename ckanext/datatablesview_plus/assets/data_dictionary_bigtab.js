// console.log( 'registering data-dictionary-bigtab');

this.ckan.module('data-dictionary-bigtab', function (jQuery) {

  return {
    initialize: function () {
      // console.log('Data Dictionary BigTab DataTable Init');
      var callerId = this.el.attr('id');
      var datatable = jQuery('#' + callerId + ' table').DataTable({ 
        paging: false,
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

        headerCallback: function (thead, data, start, end, display) {

          var api = this.api();

          api.columns().header().each(function (headerElement, index) {

            if( index == 0 ) {
              $(headerElement).attr('title','Activate to sort Descending');
            } else {
              $(headerElement).attr('title','Activate to sort Ascending');
            }

            // $(headerElement).attr('aria-sort','none');
            $(headerElement).attr('data-bs-toggle','tooltip');
            $(headerElement).attr('data-bs-trigger','focus');
            $(headerElement).attr('data-bs-placement','top');
            $(headerElement).attr('data-bs-custom-class','twdh-tooltip');
            $(headerElement).addClass( 'twdh-tooltip-span' );
          });

        }

      });

      jQuery('#' + callerId).addClass('js-initialized');

      datatable.on( 'order', function() {

        var order = datatable.order(); 
        var th = datatable.column(order[0][0]).header(); 
        var new_title = '';

        console.log( th );
        console.log( order[0][0] + ' ' + order[0][1] );
        // console.log( order[0] + ':' + order[1] );
        if( order[0][1] == 'asc' ) {
          new_title = 'Activate to sort Descending';
        } else if( order[0][1] == 'desc' ) {
          /* Check to see if we're in the first column aka default order column */
          console.log( 'hello' );
          if( order[0][0] == 0 ) {
            console.log( 'world1' );
            new_title = 'Activate to sort Ascending';
          } else {
            console.log( 'world2' );
            new_title = 'Activate to return to Default sort order';
          }
        } else {
          new_title = 'Activate to sort Ascending ';
        }
        $(th).attr('title',new_title);

        const tooltip = bootstrap.Tooltip.getInstance(th);
        if( tooltip ) {
          tooltip._config.title = new_title;

          if (tooltip.tip) {
            const inner = tooltip.tip.querySelector('.tooltip-inner');
            if (inner) {
              inner.textContent = new_title;
            }
          }
          console.log( 'HELLO WORLD' );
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
