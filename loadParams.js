
// Format date as DD.MM.YYYY
const billDate = new Date().toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
});

    // Monatsnamen
const monthNames = [
"Januar", "Februar", "März", "April", "Mai", "Juni",
"Juli", "August", "September", "Oktober", "November", "Dezember"
];
    
var Params;
const Invoice = {

    addTitle : function() {

        const title = document.createElement("title");
        title.textContent = `Rechnung ${Params.RechnungsNr} - Ristorante Pizzeria La Planet`;
        document.head.appendChild(title);
    },
    addCustomerInfo : function(customer) {
        customer.innerHTML = `<p class="font-semibold text-gray-900">${Params.Customer}</p>
        <p>${Params.Address}</p>
        <p class='mt-0.5'>${Params.PlzOrt}</p>`;
    },
    updateBillingInfo : function() {
        const [day, month, year] = Params.Datum.split(".");

        const monthText = `${monthNames[parseInt(month, 10) - 1]} ${year}`;

        // Gesamtsumme is the Brutto amount (including 7% MwSt.)
        const brutto = parseFloat(Params.Gesamtsumme.replace(",", "."));

        // Calculate Netto from Brutto
        const netto = brutto / 1.07;  // (1 + taxRate / 100)

        // Calculate 7% MwSt. from Netto
        const tax = brutto - netto;
        // OR   const tax = netto * 0.07;

        // Format numbers in German style
        const formatDE = value =>
        value.toLocaleString("de-DE", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        Object.assign(Params, {
            Month: monthText,
            Gesamtsumme: formatDE(brutto),
            Tax: formatDE(tax),
            netto: formatDE(netto)
        });

    },
    docorate : function(customer)
    {
        this.addTitle();
        this.addCustomerInfo(customer);
        this.updateBillingInfo();        
    }
}

const Components = {

    //param controls 
     'inp_rechnNr' : document.getElementById('input_RechnNr'),
     'inp_RechnGesamt' : document.getElementById('input_RechnGesamt'),
        
    //report controls
     'customer'     : document.getElementById("Customer"), 
     'rechnDate'    : document.getElementById('RechnDatum'),
     'rechnNr'      : document.getElementById('RechnNr'),
     'rechnMonat'   : document.getElementById('RechnMonat'),
     'RechnBetrag1' : document.getElementById('RechnBetrag1'),
     'RechnBetrag2' : document.getElementById('RechnBetrag2'),
     'RechnTax'     : document.getElementById('RechnTax'),
     'RechnGesamt'  : document.getElementById('RechnGesamt'),
     //'btn_gen_invoice' : document.getElementById('gen_invoice'),
     'btn_gen_pdf_invoice' : document.getElementById('gen_pdf_invoice'),
     
    //continers
     'paramsPanel'    : document.getElementById("input_ParamBox"),
     'invoicePanel'   : document.getElementById("InvoiceToPrint"), 
     'attachEvents' : function ()
     {  
        //this.btn_gen_invoice.addEventListener('click', () => Components.showInvoicePanel())
        this.btn_gen_pdf_invoice.addEventListener('click', () => {
            Components.showInvoicePanel()
            window.print()
        })
        console.log("Events attached")
     },
     'getParameters' : function(){
        Params = { 
            "Customer": "Gelenk und Sportklinik am Flughafen",
            "Address": "Brunshofstr. 2",
            "PlzOrt": "45470 Mülheim an der Ruhr",
            "Datum": billDate,
            "RechnungsNr": this.inp_rechnNr.value,
            "Gesamtsumme": this.inp_RechnGesamt.value //Bruttobetrag 
        }},
        'printParameters' : function() {
            this.rechnDate.innerHTML = Params.Datum 
            this.rechnNr.innerHTML =  Params.RechnungsNr
            this.rechnMonat.innerHTML = Params.Month 

            this.RechnBetrag1.innerHTML = Params.netto;
            this.RechnBetrag2.innerHTML = Params.netto;
            this.RechnTax.innerHTML = Params.Tax;
            this.RechnGesamt.innerHTML = Params.Gesamtsumme;
        },
        'showInvoicePanel': function () {
            this.paramsPanel.style.display = "none";
            this.invoicePanel.style.display = "";
            this.getParameters();
            Invoice.docorate(this.customer);
            this.printParameters();
    }
}

document.addEventListener("DOMContentLoaded", (event) => {
    Components.attachEvents();
});

/*
function AmountFromBillnetto(n)
{
       return n / 1.07;   
}

*/