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
            className: 'dt-desc',
            targets: 0
          },
        ],

        headerCallback: function (thead, data, start, end, display) {

          var api = this.api();

          api.columns().header().each(function (headerElement, index) {

            if( $(headerElement).hasClass('dt-desc') ) {
              $(headerElement).attr('title','Sort Descending by ' + $(headerElement).text());
            } else {
              $(headerElement).attr('title','Sort Ascending by ' + $(headerElement).text());
            }

            // $(headerElement).attr('aria-sort','none');
            $(headerElement).attr('data-bs-toggle','tooltip');
            $(headerElement).attr('data-bs-placement','top');
            $(headerElement).attr('data-bs-custom-class','twdh-tooltip');
            $(headerElement).addClass( 'twdh-tooltip-span' );

          });

        }

      });

      jQuery('#' + callerId).addClass('js-initialized');

      datatable.on( 'order', function() {

        var order = datatable.order(); 
        // console.log( order[0][1] );

        var th = datatable.column(order[0][0]).header(); 

        if( order[0][1] == 'asc' ) {
          var new_title = 'Sort Descending by ' + $(th).text();
          $(th).removeClass('dt-asc');
          $(th).addClass('dt-desc');
        } else {
          var new_title = 'Sort Ascending by ' + $(th).text();
          $(th).removeClass('dt-desc');
          $(th).addClass('dt-asc');
        }
        $(th).attr('title',new_title);
        $(th).attr('data-bs-original-title',new_title);

        // const element = document.getElementById(th.id);
        const element = th;
        // console.log( element );
        const tooltip = bootstrap.Tooltip.getInstance(element);
        // console.log( tooltip );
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
        const tbody = document.querySelector('#dtprv_wrapper tbody');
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

$('button[data-bs-toggle="tab"]').on('shown.bs.tab', function (e) {
  // console.log( 'Big Tab Switch' );

  // Automatically find and adjust any DataTable inside the newly visible tab
  $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();


});
