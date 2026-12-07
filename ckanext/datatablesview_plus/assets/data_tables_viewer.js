// console.log( 'registering datatable data-tables-viewer');

this.ckan.module('data-tables-viewer', function (jQuery) {

  // pager variables
  var table_rows_per_page = 1000;

  return {
    initialize: function () {

      var callerId = this.el.attr('id'); 

      // console.log('Data Resource BigTab DataTable Init');
      // console.log( callerId );
      $.fn.dataTable.ext.errMode = 'throw';
      
      // Initialize datatable. To set options on DataTable, use data-attribute 
      // tags in templates/datatables/datatables_view.html
      var datatable = jQuery('#'+callerId).DataTable({

        // Turn on sorting arrows
        ordering: true,

        //  column order
        order: [[0, 'asc']],

        // disallow column reordering
        colReorder: false,

        // Set language strings
        language: {

          emptyTable: 'No matching rows found',
          zeroRecords: 'No matching records found',
          lengthMenu: '_MENU_ rows per page',
          paginate: {
            first: '<i class="fa fa-angle-double-left" aria-hidden="true"></i>',
            previous: '<i class="fa fa-angle-left" aria-hidden="true"></i>',
            next: '<i class="fa fa-angle-right" aria-hidden="true"></i>',
            last: '<i class="fa fa-angle-double-right" aria-hidden="true"></i>'
          },
          buttons: {
            copyTitle: ''
          },
        },
        
        // We may want to turn this on? https://datatables.net/reference/option/deferRender
        deferRender: false,

        // turn on scroller
        paging: false,
        scrollX: true,
        scrollY: "",
        scrollCollapse: true,
        fixedColumns: {
          start: 1
        },

        columnDefs: [

          // make sure id column on far left stays narrow
          {
            title: '#',
            width: '20px',
            targets: 0,
            orderSequence: ['asc', 'desc'] // Don't offer 'return to default order' on default column
          },

          // make sure all text is rendered as text in case tables have HTML in them
          {
            targets: '_all',
            tabIndex: -1,

            //  render: DataTable.render.text();
            render: function(data, type, row){
              const regex1 = /T00:00:00$/;
              const regex2 = / 00:00:00$/;
              const regex3 = /^1899-12-31T/;
              const regex4 = /^1899-12-31 /;

              if( data.match(regex1) ||  data.match(regex2) ||  data.match(regex3) ||  data.match(regex4) ) {
                return data.replace( regex1, '' ).replace( regex2, '' ).replace( regex3, '' ).replace( regex4, '' );
              } else {
                return escapeHtml( data );
              }
              
            }

          }

        ],

        initComplete: function (settings, json) {

          // show table
          // let tableId = this.api().table().node().id;
          jQuery('#dtprv_wrapper').prev('.dt-spinner').hide(); 
          jQuery('#dtprv_wrapper').show(); 

          // adjust columns
          $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();

        },

        drawCallback: function( settings ) {
          
        },

        infoCallback: function (settings, start, end, max, total, pre) {

          if( total == 0 ) {

            // return "0 rows found";
            return "";

          } else {

            // if( dtprv_is_preview ) {
            if (dtprv_is_preview == 'True') {
              return "Previewing " + start.toLocaleString("en-US") + "-" + end.toLocaleString("en-US") + " of " + dtprv_total_record_count.toLocaleString("en-US") + "  row" + (dtprv_total_record_count != 1 ? 's' : '');
            } else {

              return total.toLocaleString("en-US") + "  row" + (total != 1 ? 's' : '');

            }

          }
          
        },

        headerCallback: function (thead, data, start, end, display) {

          // Set up first column that contains sort order ids
          $(thead).find('th .dt-column-title').eq(0).html('#');
          $(thead).find('th').eq(0).attr('data-term','Default Order' );
          $(thead).find('th').eq(0).addClass('dt-asc' );

          // replace column header labels with those from the data dictionary if available
          // console.log( $('#dtplus_dtprv_wrapper .dt-scroll-headInner table').attr('data-datadictionary') );
          var datadict = JSON.parse(
            $('#dtplus_dtprv_wrapper .dt-scroll-headInner table').attr('data-datadictionary')
          );

          var label = '';
          var column = '';
          var unit = '';

          $(datadict).each(function (i) {

            label = escapeHtml( datadict[i].id );

            if (
              'info' in datadict[i] && 
              typeof datadict[i].info.label !== 'undefined' && 
              datadict[i].info.label !== false && 
              datadict[i].info.label !== '' 

            ) {

              label = escapeHtml( datadict[i].info.label );
              column = escapeHtml( datadict[i].id );

              // If column is unnamed and it has been given a label, use the label as the column
              if( column == '' || column == 'twdh_' ) {
                column = label;
              }
              if (datadict[i].id != datadict[i].info.label) {
                label = '<div class="dtlabel">' + column + '</div>' + 
                  '<div class="small dim">' + label + '</div>';
              }

            }

            if (
              'info' in datadict[i] && 
              typeof datadict[i].info.unit !== 'undefined' && 
              datadict[i].info.unit !== false && 
              datadict[i].info.unit !== '' 
            ) {

              unit = escapeHtml( datadict[i].info.unit );
              label = label + '<div class="small dim">(' + unit + ')</div>';
              
            }

            if( label != '' ) {
              // Remove twdh_ prefix that may be prepended by DP+ on 'unsafe' column headers
              $(thead).find('th .dt-column-title').eq(i + 1).html(label.replace("twdh_", ""));

              
            }
          
            // Stash the original term as an attribute so that we can use it when exporting data
            $(thead).find('th').eq(i + 1).attr('data-term', datadict[i].id);

          });

          datatable.columns().header().each(function (headerElement, index) {

            if( index == 0 ) {
              /* If we're in the first column it is already sorted ascending */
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

        rowCallback: function( row, data ) {

          /*
          var count = 0;
          for (const d of data) {
            if( d == 'None' ){ $('td:eq('+count+')', row).html( '' ); }
            count++;
          }
          */

        }

      });
      // End of DataTable initilization

      /* Update header based on whether DataTable is a preview or a full dataset */
      var dtprv_is_preview = $('#dtprv_is_preview').val();
      var dtprv_preview_rows = parseInt($('#dtprv_preview_rows').val());
      var dtprv_total_record_count = parseInt($('#dtprv_total_record_count').val());
      var dtprv_date_modified = $('#dtprv_metadata_modified').val();
      var dtprv_status = $('');

      if (dtprv_is_preview == 'True') {

        dtprv_status = $(
          '<div id="dtprv_status">' +
          '<p class="warning">' +
          'Only the first ' + dtprv_preview_rows.toLocaleString("en-US") + ' rows of this dataset are shown in the data viewer due to storage restrictions.<br/>' +
          'Download the full dataset to access all ' + dtprv_total_record_count.toLocaleString("en-US") + ' rows.' +
          '</p>' +
          '</div>'
        );
        dtprv_status.insertBefore('#dtprv_processing');
        $('.dt-buttons').css('display', 'none');

      } else {

        // Show pointer cursor when hovering over selectable body of table
        $('#dtprv tbody').css('cursor', 'pointer');

      }

      // Detect whether the window is in an iframe
      /*
      function _inIframe() {
        try {
            return window.self !== window.top;
        } catch (e) {
            return true;
        }
      }
      */

      // Detect whether an iframe is from the same origin as the parent window
      // Returns true if called from a parent window (i.e. not an iframe)
      /*
      function _sameOrigin() {

        if( window.self !== window.top ) {

          const self = new URL(document.referrer);
          const frame = new URL(document.location.href);

          return self.origin === frame.origin;

        } else {

          return true;

        }

      }
      */

      /* Replace built in rotating ellipsis animation with TWDH preferred FontAwesome circle-o-notch animation */
      $('div.dt-processing').html('<i class="fa fa-spinner fa-spin fa-3x fa-fw"></i>');

      var selectTimeout;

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

      }),

      datatable.on( 'order', function() {
        var order = datatable.order(); 
        var th = datatable.column(order[0][0]).header(); 
        var new_title = '';

        console.log( order[0][0] + ' ' + order[0][1] );
        if( order[0][1] == 'asc' ) {
          var new_title = 'Actvate to sort Descending';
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
        $(th).attr('title',new_title);

        const element = document.getElementById(th.id);
        const tooltip = bootstrap.Tooltip.getInstance(element);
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

      var entityMap = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '/': '&#x2F;',
        '`': '&#x60;',
        '=': '&#x3D;'
      };
      
      function escapeHtml (string) {
        return String(string).replace(/[&<>"'`=\/]/g, function fromEntityMap (s) {
          return entityMap[s];
        });
      }
   
    }

  }
  
});

/*
$(document).on('click', 'a.resource-view-link', function (event) {

  const targetPaneId = event.target.getAttribute('data-id');
  // console.log( targetPaneId );
  $( '#view-' + targetPaneId + ' .dt-wrapper' ).show();
  $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();

});
*/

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
